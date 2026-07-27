import { siteConfig } from "@/config/site";
import { generateCategorySlug } from "@/lib/utils/slug";
import { getCategoryImageWithCache } from "@/lib/categories/images-server";
import type { CategoryListItem } from "@/types/product";

export function getDefaultCategories(): CategoryListItem[] {
  return siteConfig.defaultCategories.map((name, index) => {
    const slug = generateCategorySlug(name);
    return {
      _id: `default-${slug}`,
      name,
      slug,
      description: `Explore our premium ${name.toLowerCase()} collection.`,
      image: getCategoryImageWithCache(slug, name),
      productCount: 0,
      parentCategory: null,
      sortOrder: index,
    };
  });
}

export function resolveDefaultCategory(slug: string): CategoryListItem | null {
  return getDefaultCategories().find((c) => c.slug === slug) ?? null;
}
