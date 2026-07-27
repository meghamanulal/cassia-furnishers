import { stripCloudinarySuffix } from "./filename";

/**
 * Converts a filename or raw string into a URL-safe slug.
 * Strips Cloudinary random suffixes before slugifying.
 */
export function generateSlug(input: string): string {
  const withoutExtension = input.replace(/\.[^/.]+$/, "");
  const cleaned = stripCloudinarySuffix(withoutExtension)
    .replace(/[_]+/g, "-")
    .replace(/[^a-zA-Z0-9\s-]/g, "")
    .trim()
    .toLowerCase();

  return cleaned
    .split(/\s+/)
    .filter(Boolean)
    .join("-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Converts a filename into a human-readable product name.
 * Strips Cloudinary random suffixes when present.
 */
export function generateProductName(filename: string): string {
  const withoutExtension = filename.replace(/\.[^/.]+$/, "");
  const cleaned = stripCloudinarySuffix(withoutExtension);
  const words = cleaned
    .replace(/[_-]+/g, " ")
    .replace(/[^a-zA-Z0-9\s]/g, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  return words
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
}

/**
 * Generates a category slug from a folder name.
 * Example: "Dining Tables" → "dining-tables"
 */
export function generateCategorySlug(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

/**
 * Ensures slug uniqueness by appending a numeric suffix.
 */
export function ensureUniqueSlug(baseSlug: string, existingSlugs: string[]): string {
  if (!existingSlugs.includes(baseSlug)) {
    return baseSlug;
  }

  let counter = 2;
  let candidate = `${baseSlug}-${counter}`;
  while (existingSlugs.includes(candidate)) {
    counter++;
    candidate = `${baseSlug}-${counter}`;
  }
  return candidate;
}
