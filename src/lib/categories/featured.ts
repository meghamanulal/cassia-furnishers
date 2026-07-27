import { homepageFeaturedCategories } from "@/config/categories";
import type { CategoryListItem } from "@/types/product";
import { isParentCategory } from "@/lib/categories/hierarchy";

/** Keep only featured parent slugs, in homepage display order. */
export function filterFeaturedHomepageCategories(
  categories: CategoryListItem[]
): CategoryListItem[] {
  const parents = categories.filter((category) => isParentCategory(category));
  const bySlug = new Map(parents.map((category) => [category.slug, category]));

  return homepageFeaturedCategories
    .map((slug) => bySlug.get(slug))
    .filter((category): category is CategoryListItem => Boolean(category));
}
