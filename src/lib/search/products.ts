import { connectDB } from "@/lib/db/mongodb";
import { isDbConfigured } from "@/config/env";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import {
  getDefaultCategories,
  resolveDefaultCategory,
} from "@/lib/categories/defaults";
import { filterFeaturedHomepageCategories } from "@/lib/categories/featured";
import { buildCategoryTree } from "@/lib/categories/hierarchy";
import { homepageFeaturedCategories } from "@/config/categories";
import { getCategoryImageWithCache } from "@/lib/categories/images-server";
import { siteConfig } from "@/config/site";
import Product from "@/models/product.model";
import Category from "@/models/category.model";
import type { ProductFilters, PaginatedResponse } from "@/types";
import type { ProductDetail, ProductListItem, CategoryListItem, CategoryTreeItem } from "@/types/product";
import type { FilterQuery, SortOrder } from "mongoose";

function serializeProduct(
  doc: Record<string, unknown>,
  categoryName?: string
): ProductListItem {
  return {
    _id: String(doc._id),
    name: doc.name as string,
    slug: doc.slug as string,
    shortDescription: doc.shortDescription as string | undefined,
    price: doc.price as number,
    compareAtPrice: doc.compareAtPrice as number | undefined,
    images: doc.images as ProductListItem["images"],
    categorySlug: doc.categorySlug as string,
    categoryName,
    stock: doc.stock as number,
    rating: doc.rating as ProductListItem["rating"],
    isFeatured: doc.isFeatured as boolean,
    isNewArrival: doc.isNewArrival as boolean,
    isBestSeller: doc.isBestSeller as boolean,
    isTrending: doc.isTrending as boolean,
  };
}

function buildSort(sort?: ProductFilters["sort"]): Record<string, SortOrder> {
  switch (sort) {
    case "oldest":
      return { createdAt: 1 };
    case "price-asc":
      return { price: 1 };
    case "price-desc":
      return { price: -1 };
    case "name-asc":
      return { name: 1 };
    case "name-desc":
      return { name: -1 };
    case "popular":
      return { "rating.count": -1, "rating.average": -1 };
    case "newest":
    default:
      return { createdAt: -1 };
  }
}

function buildFilter(
  filters: ProductFilters,
  categoryQuery?: Record<string, unknown>
): FilterQuery<typeof Product> {
  const query: FilterQuery<typeof Product> = { status: "active" };

  if (categoryQuery) {
    Object.assign(query, categoryQuery);
  } else if (filters.category) {
    query.categorySlug = filters.category;
  }
  if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
    query.price = {};
    if (filters.minPrice !== undefined) query.price.$gte = filters.minPrice;
    if (filters.maxPrice !== undefined) query.price.$lte = filters.maxPrice;
  }
  if (filters.inStock) {
    query.stock = { $gt: 0 };
  }
  if (filters.isFeatured) query.isFeatured = true;
  if (filters.isNewArrival) query.isNewArrival = true;
  if (filters.isBestSeller) query.isBestSeller = true;
  if (filters.isTrending) query.isTrending = true;
  if (filters.search?.trim()) {
    query.$text = { $search: filters.search.trim() };
  }

  return query;
}

type CategoryFilterPayload = {
  normalizedSlug: string;
  category: { _id: unknown; slug: string; parentCategory?: unknown | null } | null;
  childIds: unknown[];
  childSlugs: string[];
};

async function fetchCategoryFilterPayload(slug: string): Promise<CategoryFilterPayload> {
  const normalizedSlug = slug.trim().toLowerCase();
  const category = await Category.findOne({
    slug: normalizedSlug,
    isActive: true,
  })
    .select("_id slug parentCategory")
    .lean();

  if (!category || category.parentCategory) {
    return { normalizedSlug, category, childIds: [], childSlugs: [] };
  }

  const children = await Category.find({
    parentCategory: category._id,
    isActive: true,
  })
    .select("_id slug")
    .lean();

  return {
    normalizedSlug,
    category,
    childIds: children.map((child) => child._id),
    childSlugs: children.map((child) => child.slug),
  };
}

const getCachedCategoryFilterPayload = unstable_cache(
  async (slug: string) => fetchCategoryFilterPayload(slug),
  ["category-filter-payload"],
  { revalidate: 300, tags: ["categories"] }
);

async function buildCategoryProductQuery(
  slug: string
): Promise<Record<string, unknown>> {
  const { normalizedSlug, category, childIds, childSlugs } =
    await getCachedCategoryFilterPayload(slug);

  if (!category) {
    return { categorySlug: normalizedSlug };
  }

  if (!category.parentCategory) {
    if (childSlugs.length === 0) {
      return {
        $or: [
          { parentCategorySlug: category.slug },
          { parentCategory: category._id },
        ],
      };
    }

    return {
      $or: [
        { parentCategorySlug: category.slug },
        { parentCategory: category._id },
        { categorySlug: { $in: childSlugs } },
        { subcategory: { $in: childIds } },
      ],
    };
  }

  return {
    $or: [{ categorySlug: category.slug }, { subcategory: category._id }],
  };
}

function serializeCategory(
  category: {
    _id: unknown;
    name: string;
    slug: string;
    description?: string;
    productCount?: number;
    parentCategory?: unknown;
    sortOrder?: number;
  },
  parentLookup?: Map<string, { name: string; slug: string }>
): CategoryListItem {
  const parentId = category.parentCategory
    ? String(category.parentCategory)
    : null;
  const parent = parentId ? parentLookup?.get(parentId) : undefined;

  return {
    _id: String(category._id),
    name: category.name,
    slug: category.slug,
    description: category.description,
    image: getCategoryImageWithCache(category.slug, category.name),
    productCount: category.productCount ?? 0,
    parentCategory: parentId,
    parentSlug: parent?.slug ?? null,
    parentName: parent?.name ?? null,
    sortOrder: category.sortOrder ?? 0,
  };
}

async function fetchAllCategoriesFromDb(): Promise<CategoryListItem[]> {
  await connectDB();

  const categories = await Category.find({ isActive: true })
    .select("name slug description sortOrder productCount parentCategory")
    .sort({ sortOrder: 1, name: 1 })
    .lean();

  if (categories.length === 0) return getDefaultCategories();

  const parents = categories.filter((category) => !category.parentCategory);
  const parentLookup = new Map(
    parents.map((parent) => [
      String(parent._id),
      { name: parent.name, slug: parent.slug },
    ])
  );

  return categories.map((category) =>
    serializeCategory(category, parentLookup)
  );
}

function emptyProductsResult(page = 1, limit?: number): PaginatedResponse<ProductListItem> {
  const resolvedLimit = limit ?? siteConfig.pagination.defaultLimit;
  return {
    data: [],
    pagination: {
      page,
      limit: resolvedLimit,
      total: 0,
      totalPages: 0,
      hasNext: false,
      hasPrev: false,
    },
  };
}

export async function getProducts(
  filters: ProductFilters = {}
): Promise<PaginatedResponse<ProductListItem>> {
  const page = Math.max(1, filters.page ?? 1);
  const limit = Math.min(
    filters.limit ?? siteConfig.pagination.defaultLimit,
    siteConfig.pagination.maxLimit
  );

  if (!isDbConfigured()) {
    return emptyProductsResult(page, limit);
  }

  try {
    await connectDB();

    const skip = (page - 1) * limit;
    const categoryQuery = filters.category
      ? await buildCategoryProductQuery(filters.category)
      : undefined;
    const query = buildFilter(filters, categoryQuery);
    const sort = buildSort(filters.sort);

    const [products, total] = await Promise.all([
      Product.find(query)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .populate("category", "name slug")
        .lean(),
      Product.countDocuments(query),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      data: products.map((p) =>
        serializeProduct(
          p as Record<string, unknown>,
          (getPopulatedCategoryName(p as Record<string, unknown>))
        )
      ),
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    };
  } catch (error) {
    if (process.env.NODE_ENV === "development") {
      console.warn("getProducts: database unavailable", error);
    }
    return emptyProductsResult(page, limit);
  }
}

function getPopulatedCategoryName(doc: Record<string, unknown>): string | undefined {
  const category = doc.category as { name?: string } | null;
  if (category?.name) return category.name;
  const subcategory = doc.subcategory as { name?: string } | null;
  return subcategory?.name;
}

export async function getProductBySlug(
  slug: string
): Promise<ProductDetail | null> {
  await connectDB();

  const product = await Product.findOne({ slug, status: "active" })
    .populate("category", "name slug")
    .lean();

  if (!product) return null;

  void Product.findByIdAndUpdate(product._id, { $inc: { viewCount: 1 } });

  const base = serializeProduct(
    product as Record<string, unknown>,
    getPopulatedCategoryName(product as Record<string, unknown>)
  );

  return {
    ...base,
    description: product.description,
    specifications: product.specifications ?? [],
    materials: product.materials ?? [],
    colors: product.colors ?? [],
    tags: product.tags ?? [],
    sku: product.sku,
    dimensions: product.dimensions,
    size: product.size,
  };
}

export async function getFeaturedProducts(
  limit = 8
): Promise<ProductListItem[]> {
  const result = await getProducts({ isFeatured: true, limit });
  return result.data;
}

export async function getNewArrivals(limit = 8): Promise<ProductListItem[]> {
  const result = await getProducts({ isNewArrival: true, limit, sort: "newest" });
  return result.data;
}

export async function getBestSellers(limit = 8): Promise<ProductListItem[]> {
  const result = await getProducts({ isBestSeller: true, limit, sort: "popular" });
  return result.data;
}

const HOMEPAGE_PRODUCT_FIELDS =
  "name slug shortDescription price compareAtPrice images categorySlug stock rating isFeatured isNewArrival isBestSeller isTrending";

async function fetchHomepageProducts(limit: number) {
  if (!isDbConfigured()) {
    return { featured: [], newArrivals: [], bestSellers: [] };
  }

  await connectDB();

  const [featured, newArrivals, bestSellers] = await Promise.all([
    Product.find({ status: "active", isFeatured: true })
      .select(HOMEPAGE_PRODUCT_FIELDS)
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean(),
    Product.find({ status: "active", isNewArrival: true })
      .select(HOMEPAGE_PRODUCT_FIELDS)
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean(),
    Product.find({ status: "active", isBestSeller: true })
      .select(HOMEPAGE_PRODUCT_FIELDS)
      .sort({ "rating.count": -1, "rating.average": -1 })
      .limit(limit)
      .lean(),
  ]);

  const mapList = (docs: Record<string, unknown>[]) =>
    docs.map((doc) => serializeProduct(doc));

  return {
    featured: mapList(featured as Record<string, unknown>[]),
    newArrivals: mapList(newArrivals as Record<string, unknown>[]),
    bestSellers: mapList(bestSellers as Record<string, unknown>[]),
  };
}

const getCachedHomepageProducts = unstable_cache(
  (limit: number) => fetchHomepageProducts(limit),
  ["homepage-products"],
  { revalidate: 60, tags: ["products"] }
);

export async function getHomepageProducts(limit = 4) {
  if (!isDbConfigured()) {
    return { featured: [], newArrivals: [], bestSellers: [] };
  }
  return getCachedHomepageProducts(limit);
}

export async function getTrendingProducts(
  limit = 8
): Promise<ProductListItem[]> {
  const result = await getProducts({ isTrending: true, limit });
  return result.data;
}

export async function getRelatedProducts(
  categorySlug: string,
  excludeSlug: string,
  limit = 4
): Promise<ProductListItem[]> {
  await connectDB();

  const products = await Product.find({
    status: "active",
    categorySlug,
    slug: { $ne: excludeSlug },
  })
    .sort({ "rating.average": -1 })
    .limit(limit)
    .populate("category", "name")
    .lean();

  return products.map((p) =>
    serializeProduct(
      p as Record<string, unknown>,
      (p.category as { name?: string } | null)?.name
    )
  );
}

async function fetchCategoriesFromDb(): Promise<CategoryListItem[]> {
  return fetchAllCategoriesFromDb();
}

async function fetchHomepageFeaturedCategoriesFromDb(): Promise<CategoryListItem[]> {
  const categories = await fetchAllCategoriesFromDb();
  return filterFeaturedHomepageCategories(categories);
}

async function fetchNavCategoriesFromDb(): Promise<CategoryTreeItem[]> {
  const categories = await fetchAllCategoriesFromDb();
  return buildCategoryTree(categories);
}

const getCachedCategoryTree = unstable_cache(
  async (): Promise<CategoryTreeItem[]> => buildCategoryTree(await fetchAllCategoriesFromDb()),
  ["store-category-tree"],
  { revalidate: 300, tags: ["categories"] }
);

const getCachedCategories = unstable_cache(
  fetchCategoriesFromDb,
  ["store-categories"],
  { revalidate: 300, tags: ["categories"] }
);

const getCachedHomepageFeaturedCategories = unstable_cache(
  fetchHomepageFeaturedCategoriesFromDb,
  ["homepage-featured-categories"],
  { revalidate: 300, tags: ["categories"] }
);

const getCachedNavCategories = unstable_cache(
  fetchNavCategoriesFromDb,
  ["store-nav-categories"],
  { revalidate: 300, tags: ["categories"] }
);

export const getCategories = cache(async (): Promise<CategoryListItem[]> => {
  if (!isDbConfigured()) {
    return getDefaultCategories();
  }

  try {
    return await getCachedCategories();
  } catch (error) {
    if (process.env.NODE_ENV === "development") {
      console.warn("getCategories: database unavailable", error);
    }
    return getDefaultCategories();
  }
});

/** Categories for the homepage Collections section — fixed featured list only. */
export const getHomepageFeaturedCategories = cache(
  async (): Promise<CategoryListItem[]> => {
    if (!isDbConfigured()) {
      return filterFeaturedHomepageCategories(getDefaultCategories());
    }

    try {
      return await getCachedHomepageFeaturedCategories();
    } catch (error) {
      if (process.env.NODE_ENV === "development") {
        console.warn("getHomepageFeaturedCategories: database unavailable", error);
      }
      return filterFeaturedHomepageCategories(getDefaultCategories());
    }
  }
);

/** Hierarchical categories for shop navigation. */
export const getNavCategoryTree = cache(async (): Promise<CategoryTreeItem[]> => {
  if (!isDbConfigured()) {
    return buildCategoryTree(getDefaultCategories());
  }

  try {
    return await getCachedCategoryTree();
  } catch (error) {
    if (process.env.NODE_ENV === "development") {
      console.warn("getNavCategoryTree: database unavailable", error);
    }
    return buildCategoryTree(getDefaultCategories());
  }
});

/** Categories for navigation — hierarchical tree with subcategories. */
export const getNavCategories = cache(async (): Promise<CategoryTreeItem[]> => {
  return getNavCategoryTree();
});

export async function getCategoryBySlug(
  slug: string
): Promise<CategoryListItem | null> {
  const normalizedSlug = slug.trim().toLowerCase();

  if (isDbConfigured()) {
    try {
      await connectDB();
      const category = await Category.findOne({
        slug: normalizedSlug,
        isActive: true,
      })
        .select("name slug description productCount parentCategory sortOrder")
        .lean();

      if (category) {
        const parents = await Category.find({ parentCategory: null })
          .select("name slug")
          .lean();
        const lookup = new Map(
          parents.map((parent) => [
            String(parent._id),
            { name: parent.name, slug: parent.slug },
          ])
        );

        const serialized = serializeCategory(category, lookup);

        if (!category.parentCategory) {
          const children = await Category.find({
            parentCategory: category._id,
            isActive: true,
          })
            .select("productCount")
            .lean();
          const total = children.reduce(
            (sum, child) => sum + (child.productCount ?? 0),
            0
          );
          serialized.productCount = total || serialized.productCount;
        }

        return serialized;
      }
    } catch (error) {
      if (process.env.NODE_ENV === "development") {
        console.warn("getCategoryBySlug: database unavailable", error);
      }
    }
  }

  return resolveDefaultCategory(normalizedSlug);
}
