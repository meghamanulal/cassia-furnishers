/** Static homepage category card images (served from /public/category-images/). */
const CATEGORY_IMAGES: Record<string, string> = {
  chairs: "/category-images/chairs.jpg",
  beds: "/category-images/beds.jpg",
  sofas: "/category-images/sofas.jpg",
  "dining-tables": "/category-images/dining-tables.jpg",
  "coffee-tables": "/category-images/coffee-tables.jpg",
  "office-chairs": "/category-images/office-chairs.jpg",
  wardrobes: "/category-images/wardrobes.jpg",
  "tv-units": "/category-images/tv-units.jpg",
  tables: "/category-images/dining-tables.jpg",
  "living-chairs": "/category-images/chairs.jpg",
  bookshelves: "/category-images/bookshelves.jpg",
  "study-tables": "/category-images/study-tables.jpg",
  "outdoor-furniture": "/category-images/outdoor-furniture.jpg",
};

export function getCategoryImageUrl(slug: string): string | undefined {
  return CATEGORY_IMAGES[slug.trim().toLowerCase()];
}

export function getCategoryImageAlt(name: string): string {
  return `${name} collection`;
}

export function getCategoryImage(
  slug: string,
  name: string
): { url: string; alt: string } | undefined {
  const url = getCategoryImageUrl(slug);
  if (!url) return undefined;
  return { url, alt: getCategoryImageAlt(name) };
}

/** All static category image paths (for reference / admin). */
export const categoryImagePaths = Object.values(CATEGORY_IMAGES);
