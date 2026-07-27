"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { connectDB } from "@/lib/db/mongodb";
import { requireAdmin } from "@/lib/admin/require-admin";
import { categoryFormSchema } from "@/lib/validations/admin";
import { generateCategorySlug } from "@/lib/utils/slug";
import { buildCategoryTree } from "@/lib/categories/hierarchy";
import Category from "@/models/category.model";
import type { AdminActionResult } from "./products";

function parseCategoryForm(formData: FormData) {
  return categoryFormSchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug") || generateCategorySlug(String(formData.get("name"))),
    description: formData.get("description"),
    isActive: formData.get("isActive") === "on",
    sortOrder: formData.get("sortOrder") || 0,
    parentCategoryId: formData.get("parentCategoryId"),
  });
}

async function validateParentCategory(parentCategoryId?: string) {
  if (!parentCategoryId) return { ok: true as const, parentId: null };

  const parent = await Category.findById(parentCategoryId).lean();
  if (!parent) {
    return { ok: false as const, message: "Parent category not found" };
  }
  if (parent.parentCategory) {
    return {
      ok: false as const,
      message: "Subcategories cannot be nested more than one level deep",
    };
  }

  return { ok: true as const, parentId: parent._id };
}

export async function createCategory(
  formData: FormData
): Promise<AdminActionResult> {
  await requireAdmin();

  const parsed = parseCategoryForm(formData);
  if (!parsed.success) {
    return { success: false, message: "Invalid category data" };
  }

  try {
    await connectDB();

    const parentCheck = await validateParentCategory(parsed.data.parentCategoryId);
    if (!parentCheck.ok) {
      return { success: false, message: parentCheck.message };
    }

    const existing = await Category.findOne({ slug: parsed.data.slug });
    if (existing) {
      return { success: false, message: "Category slug already exists" };
    }

    const category = await Category.create({
      name: parsed.data.name,
      slug: parsed.data.slug,
      description: parsed.data.description,
      isActive: parsed.data.isActive,
      sortOrder: parsed.data.sortOrder,
      parentCategory: parentCheck.parentId,
      productCount: 0,
    });

    revalidatePath("/admin/categories");
    revalidateTag("categories", "max");
    revalidateTag("admin-dashboard", "max");
    revalidatePath("/shop");
    return {
      success: true,
      message: parentCheck.parentId ? "Subcategory created" : "Parent category created",
      id: String(category._id),
    };
  } catch {
    return { success: false, message: "Failed to create category" };
  }
}

export async function updateCategory(
  categoryId: string,
  formData: FormData
): Promise<AdminActionResult> {
  await requireAdmin();

  const parsed = parseCategoryForm(formData);
  if (!parsed.success) {
    return { success: false, message: "Invalid category data" };
  }

  try {
    await connectDB();

    const category = await Category.findById(categoryId);
    if (!category) return { success: false, message: "Category not found" };

    const parentCheck = await validateParentCategory(parsed.data.parentCategoryId);
    if (!parentCheck.ok) {
      return { success: false, message: parentCheck.message };
    }

    if (String(parentCheck.parentId) === String(category._id)) {
      return { success: false, message: "A category cannot be its own parent" };
    }

    if (!parentCheck.parentId) {
      const hasParent = await Category.exists({ parentCategory: category._id });
      if (hasParent && parsed.data.parentCategoryId) {
        return {
          success: false,
          message: "Parent categories with subcategories cannot become subcategories",
        };
      }
    }

    const slugConflict = await Category.findOne({
      slug: parsed.data.slug,
      _id: { $ne: categoryId },
    });
    if (slugConflict) {
      return { success: false, message: "Category slug already exists" };
    }

    category.name = parsed.data.name;
    category.slug = parsed.data.slug;
    category.description = parsed.data.description;
    category.isActive = parsed.data.isActive;
    category.sortOrder = parsed.data.sortOrder;
    category.parentCategory = parentCheck.parentId;
    await category.save();

    revalidatePath("/admin/categories");
    revalidateTag("categories", "max");
    revalidateTag("admin-dashboard", "max");
    revalidatePath("/shop");
    return { success: true, message: "Category updated" };
  } catch {
    return { success: false, message: "Failed to update category" };
  }
}

export async function deleteCategory(
  categoryId: string
): Promise<AdminActionResult> {
  await requireAdmin();

  try {
    await connectDB();
    const category = await Category.findById(categoryId);
    if (!category) return { success: false, message: "Category not found" };

    const childCount = await Category.countDocuments({
      parentCategory: category._id,
    });
    if (childCount > 0) {
      return {
        success: false,
        message: `Cannot delete — ${childCount} subcategories under this category`,
      };
    }

    if (category.productCount > 0) {
      return {
        success: false,
        message: `Cannot delete — ${category.productCount} products in this category`,
      };
    }

    await Category.findByIdAndDelete(categoryId);
    revalidatePath("/admin/categories");
    revalidateTag("categories", "max");
    revalidateTag("admin-dashboard", "max");
    return { success: true, message: "Category deleted" };
  } catch {
    return { success: false, message: "Failed to delete category" };
  }
}

export async function getAdminCategories() {
  await requireAdmin();
  await connectDB();

  const categories = await Category.find()
    .sort({ sortOrder: 1, name: 1 })
    .lean();

  const parents = categories.filter((category) => !category.parentCategory);
  const parentLookup = new Map(
    parents.map((parent) => [String(parent._id), parent.name])
  );

  const flat = categories.map((category) => ({
    _id: String(category._id),
    name: category.name,
    slug: category.slug,
    description: category.description,
    isActive: category.isActive,
    sortOrder: category.sortOrder,
    productCount: category.productCount,
    parentCategory: category.parentCategory
      ? String(category.parentCategory)
      : null,
    parentName: category.parentCategory
      ? parentLookup.get(String(category.parentCategory)) ?? null
      : null,
    createdAt: category.createdAt.toISOString(),
  }));

  return {
    flat,
    tree: buildCategoryTree(
      flat.map((category) => ({
        ...category,
        image: undefined,
        parentSlug: null,
        sortOrder: category.sortOrder,
      }))
    ),
    parents: flat.filter((category) => !category.parentCategory),
  };
}

export async function getAdminParentCategories() {
  const { parents } = await getAdminCategories();
  return parents;
}
