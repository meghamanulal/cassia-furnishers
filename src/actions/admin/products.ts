"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { connectDB } from "@/lib/db/mongodb";
import { requireAdmin } from "@/lib/admin/require-admin";
import { productFormSchema, type ProductFormInput } from "@/lib/validations/admin";
import type { IProductDimensions } from "@/types";
import { generateSlug, ensureUniqueSlug } from "@/lib/utils/slug";
import { resolveProductCategories } from "@/lib/categories/product-categories";
import Product from "@/models/product.model";
import Category from "@/models/category.model";

export type AdminActionResult = {
  success: boolean;
  message?: string;
  id?: string;
};

function parseImages(data: {
  imagesJson?: string;
  imageUrl?: string;
  imageAlt?: string;
  name: string;
  slug: string;
}) {
  if (data.imagesJson) {
    try {
      const parsed = JSON.parse(data.imagesJson) as {
        url: string;
        alt?: string;
        isPrimary?: boolean;
      }[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((img, i) => ({
          url: img.url,
          publicId: img.url.includes("cloudinary.com")
            ? img.url.split("/upload/")[1]?.split(".")[0] ?? `manual/${data.slug}-${i}`
            : `manual/${data.slug}-${i}`,
          alt: img.alt || data.name,
          isPrimary: img.isPrimary ?? i === 0,
          sortOrder: i,
        }));
      }
    } catch {
      // fall through
    }
  }

  if (data.imageUrl) {
    return [
      {
        url: data.imageUrl,
        publicId: `manual/${data.slug}`,
        alt: data.imageAlt || data.name,
        isPrimary: true,
        sortOrder: 0,
      },
    ];
  }

  return [];
}

function formStr(value: FormDataEntryValue | null): string | undefined {
  if (value === null || value === undefined) return undefined;
  const s = String(value).trim();
  return s === "" ? undefined : s;
}

function buildDimensions(
  data: Pick<
    ProductFormInput,
    "dimensionWidth" | "dimensionHeight" | "dimensionDepth" | "dimensionUnit"
  >
): IProductDimensions | undefined {
  const { dimensionWidth, dimensionHeight, dimensionDepth, dimensionUnit } =
    data;

  if (
    dimensionWidth === undefined &&
    dimensionHeight === undefined &&
    dimensionDepth === undefined
  ) {
    return undefined;
  }

  return {
    width: dimensionWidth,
    height: dimensionHeight,
    depth: dimensionDepth,
    unit: dimensionUnit,
  };
}

function parseProductForm(formData: FormData) {
  const name = String(formData.get("name") ?? "");
  const slugRaw = formData.get("slug");
  const raw = {
    name,
    slug: slugRaw ? String(slugRaw) : generateSlug(name),
    description: formStr(formData.get("description")),
    shortDescription: formStr(formData.get("shortDescription")),
    parentCategoryId: String(formData.get("parentCategoryId") ?? ""),
    subcategoryId: String(formData.get("subcategoryId") ?? ""),
    price: formData.get("price"),
    compareAtPrice: formData.get("compareAtPrice"),
    stock: formData.get("stock"),
    sku: formStr(formData.get("sku")),
    status: String(formData.get("status") || "active"),
    isFeatured: formData.get("isFeatured") === "on",
    isNewArrival: formData.get("isNewArrival") === "on",
    isBestSeller: formData.get("isBestSeller") === "on",
    isTrending: formData.get("isTrending") === "on",
    materials: formStr(formData.get("materials")),
    colors: formStr(formData.get("colors")),
    size: formStr(formData.get("size")),
    dimensionWidth: formData.get("dimensionWidth"),
    dimensionHeight: formData.get("dimensionHeight"),
    dimensionDepth: formData.get("dimensionDepth"),
    dimensionUnit: String(formData.get("dimensionUnit") || "cm"),
    imageUrl: formStr(formData.get("imageUrl")),
    imageAlt: formStr(formData.get("imageAlt")),
    imagesJson: formStr(formData.get("imagesJson")),
  };

  const parsed = productFormSchema.safeParse(raw);
  if (!parsed.success) {
    console.error("[parseProductForm] Validation failed:", parsed.error.flatten().fieldErrors);
  }
  return parsed;
}

function formatValidationError(
  parsed: ReturnType<typeof productFormSchema.safeParse>
): string {
  if (parsed.success) return "";
  const first = parsed.error.flatten().fieldErrors;
  const msg = Object.entries(first)
    .map(([k, v]) => `${k}: ${(v as string[] | undefined)?.[0] ?? "invalid"}`)
    .join("; ");
  return msg || "Invalid product data";
}

export async function createProduct(
  formData: FormData
): Promise<AdminActionResult> {
  await requireAdmin();
  const parsed = parseProductForm(formData);
  if (!parsed.success) {
    return { success: false, message: formatValidationError(parsed) };
  }

  try {
    await connectDB();
    const data = parsed.data;

    const resolved = await resolveProductCategories(data.subcategoryId);
    if (!resolved) {
      return { success: false, message: "Select a valid subcategory" };
    }
    if (String(resolved.parentCategory._id) !== data.parentCategoryId) {
      return {
        success: false,
        message: "Parent category does not match the selected subcategory",
      };
    }

    const existingSlugs = await Product.find({}, { slug: 1 }).lean();
    const slug = ensureUniqueSlug(
      data.slug,
      existingSlugs.map((p) => p.slug)
    );

    const images = parseImages({
      imagesJson: data.imagesJson,
      imageUrl: data.imageUrl,
      imageAlt: data.imageAlt,
      name: data.name,
      slug,
    });

    if (images.length === 0) {
      return { success: false, message: "At least one product image is required" };
    }

    const product = await Product.create({
      name: data.name,
      slug,
      description: data.description,
      shortDescription: data.shortDescription,
      parentCategory: resolved.parentCategory._id,
      parentCategorySlug: resolved.parentCategory.slug,
      subcategory: resolved.subcategory._id,
      category: resolved.subcategory._id,
      categorySlug: resolved.subcategory.slug,
      images,
      price: data.price,
      compareAtPrice: data.compareAtPrice || undefined,
      stock: data.stock,
      sku: data.sku,
      status: data.status,
      isFeatured: data.isFeatured,
      isNewArrival: data.isNewArrival,
      isBestSeller: data.isBestSeller,
      isTrending: data.isTrending,
      materials: data.materials
        ? data.materials.split(",").map((s) => s.trim()).filter(Boolean)
        : [],
      colors: data.colors
        ? data.colors.split(",").map((s) => s.trim()).filter(Boolean)
        : [],
      size: data.size || undefined,
      dimensions: buildDimensions(data),
      importMeta: { importMethod: "manual" },
    });

    await Category.findByIdAndUpdate(resolved.subcategory._id, {
      $inc: { productCount: 1 },
    });

    revalidatePath("/admin/products");
    revalidatePath("/shop");
    revalidateTag("products", "max");
    revalidateTag("admin-dashboard", "max");
    return { success: true, message: "Product created", id: String(product._id) };
  } catch (error) {
    console.error("Create product error:", error);
    return { success: false, message: "Failed to create product" };
  }
}

export async function submitProductUpdate(
  _prev: AdminActionResult,
  formData: FormData
): Promise<AdminActionResult> {
  const productId = String(formData.get("productId") ?? "");
  if (!productId) {
    console.error("[submitProductUpdate] Missing productId in form data");
    return { success: false, message: "Missing product ID" };
  }
  console.log("[submitProductUpdate] Updating product:", productId);
  return updateProduct(productId, formData);
}

export async function submitProductCreate(
  _prev: AdminActionResult,
  formData: FormData
): Promise<AdminActionResult> {
  console.log("[submitProductCreate] Creating product");
  return createProduct(formData);
}

export async function updateProduct(
  productId: string,
  formData: FormData
): Promise<AdminActionResult> {
  await requireAdmin();
  const parsed = parseProductForm(formData);
  if (!parsed.success) {
    const message = formatValidationError(parsed);
    console.error("[updateProduct] Validation failed for", productId, message);
    return { success: false, message };
  }

  try {
    await connectDB();
    const data = parsed.data;
    console.log("[updateProduct] Saving:", productId, {
      name: data.name,
      price: data.price,
      slug: data.slug,
    });
    const product = await Product.findById(productId);
    if (!product) return { success: false, message: "Product not found" };

    const resolved = await resolveProductCategories(data.subcategoryId);
    if (!resolved) {
      return { success: false, message: "Select a valid subcategory" };
    }
    if (String(resolved.parentCategory._id) !== data.parentCategoryId) {
      return {
        success: false,
        message: "Parent category does not match the selected subcategory",
      };
    }

    const previousSubcategoryId = String(product.subcategory ?? product.category);

    if (previousSubcategoryId !== String(resolved.subcategory._id)) {
      await Category.findByIdAndUpdate(previousSubcategoryId, {
        $inc: { productCount: -1 },
      });
      await Category.findByIdAndUpdate(resolved.subcategory._id, {
        $inc: { productCount: 1 },
      });
    }

    // Slug uniqueness — allow keeping own slug
    if (data.slug !== product.slug) {
      const conflict = await Product.findOne({
        slug: data.slug,
        _id: { $ne: productId },
      });
      if (conflict) {
        return { success: false, message: "Slug already in use by another product" };
      }
    }

    product.name = data.name;
    product.slug = data.slug;
    product.description = data.description;
    product.shortDescription = data.shortDescription;
    product.parentCategory = resolved.parentCategory._id;
    product.parentCategorySlug = resolved.parentCategory.slug;
    product.subcategory = resolved.subcategory._id;
    product.category = resolved.subcategory._id;
    product.categorySlug = resolved.subcategory.slug;
    product.price = data.price;
    product.compareAtPrice = data.compareAtPrice || undefined;
    product.stock = data.stock;
    product.sku = data.sku || undefined;
    product.status = data.status;
    product.isFeatured = Boolean(data.isFeatured);
    product.isNewArrival = Boolean(data.isNewArrival);
    product.isBestSeller = Boolean(data.isBestSeller);
    product.isTrending = Boolean(data.isTrending);
    product.materials = data.materials
      ? data.materials.split(",").map((s) => s.trim()).filter(Boolean)
      : [];
    product.colors = data.colors
      ? data.colors.split(",").map((s) => s.trim()).filter(Boolean)
      : [];
    product.size = data.size || undefined;
    product.dimensions = buildDimensions(data);

    if (data.imagesJson) {
      const parsedImages = parseImages({
        imagesJson: data.imagesJson,
        imageUrl: data.imageUrl,
        imageAlt: data.imageAlt,
        name: data.name,
        slug: data.slug,
      });

      if (parsedImages.length > 0) {
        product.images = parsedImages.map((img) => {
          const existing = product.images.find((e) => e.url === img.url);
          return existing
            ? { ...img, publicId: existing.publicId }
            : img;
        });
      }
    }

    await product.save();
    console.log("[updateProduct] Saved successfully:", productId);

    revalidatePath("/admin/products");
    revalidatePath(`/admin/products/${productId}`);
    revalidatePath(`/product/${product.slug}`);
    revalidatePath("/shop");
    revalidateTag("products", "max");
    revalidateTag("admin-dashboard", "max");
    return { success: true, message: "Product updated successfully" };
  } catch (error) {
    console.error("Update product error:", error);
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to update product",
    };
  }
}

export async function deleteProduct(productId: string): Promise<AdminActionResult> {
  await requireAdmin();
  try {
    await connectDB();
    const product = await Product.findByIdAndDelete(productId);
    if (!product) return { success: false, message: "Product not found" };

    await Category.findByIdAndUpdate(product.subcategory ?? product.category, {
      $inc: { productCount: -1 },
    });
    revalidatePath("/admin/products");
    revalidatePath("/shop");
    revalidateTag("products", "max");
    revalidateTag("admin-dashboard", "max");
    return { success: true, message: "Product deleted" };
  } catch {
    return { success: false, message: "Failed to delete product" };
  }
}

export async function bulkEditProducts(
  productIds: string[],
  updates: {
    subcategoryId?: string;
    price?: number;
    stock?: number;
    status?: "active" | "archived" | "draft";
  }
): Promise<AdminActionResult> {
  await requireAdmin();
  if (productIds.length === 0) {
    return { success: false, message: "No products selected" };
  }

  try {
    await connectDB();
    const setFields: Record<string, unknown> = {};

    if (updates.price !== undefined) setFields.price = updates.price;
    if (updates.stock !== undefined) setFields.stock = updates.stock;
    if (updates.status) setFields.status = updates.status;

    if (updates.subcategoryId) {
      const resolved = await resolveProductCategories(updates.subcategoryId);
      if (!resolved) return { success: false, message: "Subcategory not found" };

      const products = await Product.find({ _id: { $in: productIds } });
      for (const product of products) {
        const previousSubcategoryId = String(product.subcategory ?? product.category);
        if (previousSubcategoryId !== String(resolved.subcategory._id)) {
          await Category.findByIdAndUpdate(previousSubcategoryId, {
            $inc: { productCount: -1 },
          });
        }
      }
      await Category.findByIdAndUpdate(resolved.subcategory._id, {
        $inc: {
          productCount: products.filter(
            (product) =>
              String(product.subcategory ?? product.category) !==
              String(resolved.subcategory._id)
          ).length,
        },
      });

      setFields.parentCategory = resolved.parentCategory._id;
      setFields.parentCategorySlug = resolved.parentCategory.slug;
      setFields.subcategory = resolved.subcategory._id;
      setFields.category = resolved.subcategory._id;
      setFields.categorySlug = resolved.subcategory.slug;
    }

    if (Object.keys(setFields).length === 0) {
      return { success: false, message: "No updates provided" };
    }

    await Product.updateMany({ _id: { $in: productIds } }, { $set: setFields });

    revalidatePath("/admin/products");
    revalidatePath("/shop");
    revalidateTag("products", "max");
    revalidateTag("admin-dashboard", "max");
    return {
      success: true,
      message: `${productIds.length} product(s) updated`,
    };
  } catch {
    return { success: false, message: "Bulk edit failed" };
  }
}

export async function bulkUpdateProducts(
  productIds: string[],
  action: "activate" | "archive" | "delete" | "feature"
): Promise<AdminActionResult> {
  await requireAdmin();
  if (productIds.length === 0) {
    return { success: false, message: "No products selected" };
  }

  try {
    await connectDB();

    switch (action) {
      case "activate":
        await Product.updateMany(
          { _id: { $in: productIds } },
          { status: "active" }
        );
        break;
      case "archive":
        await Product.updateMany(
          { _id: { $in: productIds } },
          { status: "archived" }
        );
        break;
      case "feature":
        await Product.updateMany(
          { _id: { $in: productIds } },
          { isFeatured: true }
        );
        break;
      case "delete":
        const products = await Product.find({ _id: { $in: productIds } });
        await Product.deleteMany({ _id: { $in: productIds } });
        for (const p of products) {
          await Category.findByIdAndUpdate(p.subcategory ?? p.category, {
            $inc: { productCount: -1 },
          });
        }
        break;
    }

    revalidatePath("/admin/products");
    revalidatePath("/shop");
    revalidateTag("products", "max");
    revalidateTag("admin-dashboard", "max");
    return {
      success: true,
      message: `${productIds.length} product(s) updated`,
    };
  } catch {
    return { success: false, message: "Bulk action failed" };
  }
}

export async function getAdminProducts(options: {
  page?: number;
  search?: string;
  status?: string;
  limit?: number;
} = {}) {
  await requireAdmin();
  await connectDB();

  const page = options.page ?? 1;
  const limit = options.limit ?? 50;
  const skip = (page - 1) * limit;

  const query: Record<string, unknown> = {};
  if (options.status) query.status = options.status;
  if (options.search) {
    query.$or = [
      { name: { $regex: options.search, $options: "i" } },
      { slug: { $regex: options.search, $options: "i" } },
    ];
  }

  const [products, total] = await Promise.all([
    Product.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("category", "name slug")
      .lean(),
    Product.countDocuments(query),
  ]);

  return {
    products: products.map((p) => ({
      _id: String(p._id),
      name: p.name,
      slug: p.slug,
      price: p.price,
      stock: p.stock,
      status: p.status,
      isFeatured: p.isFeatured,
      categoryName: (p.category as { name?: string } | null)?.name,
      image: p.images[0]?.url,
      createdAt: p.createdAt.toISOString(),
    })),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function getAdminProduct(productId: string) {
  await requireAdmin();
  await connectDB();
  const product = await Product.findById(productId)
    .populate("category", "name slug")
    .lean();
  if (!product) return null;

  const category = product.category as
    | { _id?: unknown; name?: string; slug?: string }
    | string
    | null;

  const subcategoryId =
    typeof category === "object" && category !== null && "_id" in category
      ? String(category._id)
      : String(product.subcategory ?? product.category);

  const parentCategoryId = product.parentCategory
    ? String(product.parentCategory)
    : "";

  const categoryName =
    typeof category === "object" && category !== null && "name" in category
      ? category.name
      : undefined;

  return {
    _id: String(product._id),
    name: product.name,
    slug: product.slug,
    description: product.description,
    shortDescription: product.shortDescription,
    parentCategoryId,
    subcategoryId,
    categoryId: subcategoryId,
    categoryName,
    price: product.price,
    compareAtPrice: product.compareAtPrice,
    stock: product.stock,
    sku: product.sku,
    status: product.status,
    isFeatured: product.isFeatured,
    isNewArrival: product.isNewArrival,
    isBestSeller: product.isBestSeller,
    isTrending: product.isTrending,
    materials: product.materials?.join(", "),
    colors: product.colors?.join(", "),
    size: product.size,
    dimensions: product.dimensions
      ? {
          width: product.dimensions.width,
          height: product.dimensions.height,
          depth: product.dimensions.depth,
          unit: product.dimensions.unit ?? "cm",
        }
      : undefined,
    imageUrl: product.images.find((i) => i.isPrimary)?.url ?? product.images[0]?.url,
    imageAlt: product.images[0]?.alt,
    images: product.images.map((img, i) => ({
      url: img.url,
      alt: img.alt,
      isPrimary: img.isPrimary ?? i === 0,
    })),
    updatedAt: product.updatedAt.toISOString(),
  };
}
