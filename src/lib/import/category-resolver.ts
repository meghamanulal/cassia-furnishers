import { connectDB } from "@/lib/db/mongodb";
import Category from "@/models/category.model";
import { generateCategorySlug } from "@/lib/utils/slug";
import type { ResolvedCategory } from "./types";

/** Map common folder slugs to canonical category names */
const FOLDER_ALIASES: Record<string, string> = {
  chair: "Chairs",
  chairs: "Chairs",
  chair_image: "Chairs",
  "chair-image": "Chairs",
  bed: "Beds",
  beds: "Beds",
  sofa: "Sofas",
  sofas: "Sofas",
  couch: "Sofas",
  "dining-table": "Dining Tables",
  "dining-tables": "Dining Tables",
  "coffee-table": "Coffee Tables",
  "coffee-tables": "Coffee Tables",
  table: "Dining Tables",
  tables: "Dining Tables",
  "office-chair": "Office Chairs",
  "office-chairs": "Office Chairs",
  wardrobe: "Wardrobes",
  wardrobes: "Wardrobes",
  "tv-unit": "TV Units",
  "tv-units": "TV Units",
  bookshelf: "Bookshelves",
  bookshelves: "Bookshelves",
  shelf: "Bookshelves",
  "study-table": "Study Tables",
  "study-tables": "Study Tables",
  desk: "Study Tables",
  outdoor: "Outdoor Furniture",
  patio: "Outdoor Furniture",
  garden: "Outdoor Furniture",
};

/**
 * Convert a folder name to a display category name.
 * "dining-tables" → "Dining Tables"
 */
export function folderToCategoryName(folder: string): string {
  const normalized = folder.toLowerCase().trim();
  if (FOLDER_ALIASES[normalized]) {
    return FOLDER_ALIASES[normalized];
  }

  return normalized
    .replace(/[-_]+/g, " ")
    .split(" ")
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

const categoryCache = new Map<string, ResolvedCategory>();

export function clearCategoryCache() {
  categoryCache.clear();
}

/**
 * Resolve or create a category by name. Caches within an import session.
 */
export async function resolveCategory(
  categoryName: string
): Promise<ResolvedCategory> {
  const slug = generateCategorySlug(categoryName);

  if (categoryCache.has(slug)) {
    return categoryCache.get(slug)!;
  }

  await connectDB();

  let category = await Category.findOne({ slug });
  let wasCreated = false;

  if (!category) {
    const count = await Category.countDocuments();
    category = await Category.create({
      name: categoryName,
      slug,
      description: `Imported ${categoryName.toLowerCase()} collection.`,
      isActive: true,
      sortOrder: count,
      productCount: 0,
    });
    wasCreated = true;
  }

  const resolved: ResolvedCategory = {
    categoryId: String(category._id),
    categoryName: category.name,
    categorySlug: category.slug,
    wasCreated,
  };

  categoryCache.set(slug, resolved);
  return resolved;
}

export async function resolveCategoryFromFolder(
  folder: string
): Promise<ResolvedCategory> {
  const name = folderToCategoryName(folder);
  return resolveCategory(name);
}
