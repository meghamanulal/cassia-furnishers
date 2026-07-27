/** Cloudinary random suffix: 5–8 lowercase alphanumeric chars on the last `_` segment. */
const CLOUDINARY_SUFFIX = /^[a-z0-9]{5,8}$/;

/**
 * Strip a Cloudinary random suffix from a filename basename.
 * Woodstock_Plastic_Long_Back_Chair_ab12cd → Woodstock_Plastic_Long_Back_Chair
 */
export function stripCloudinarySuffix(input: string): string {
  const withoutExtension = input.replace(/\.[^/.]+$/, "");
  const segments = withoutExtension.split("_").filter(Boolean);

  if (segments.length > 1) {
    const last = segments[segments.length - 1]!.toLowerCase();
    if (CLOUDINARY_SUFFIX.test(last)) {
      segments.pop();
    }
  }

  return segments.join("_");
}

/**
 * Human-readable product name from a Cloudinary filename or public_id tail.
 */
export function productNameFromFilename(filename: string): string {
  const basename = filename.split("/").pop() ?? filename;
  const cleaned = stripCloudinarySuffix(basename);

  return cleaned
    .replace(/[_-]+/g, " ")
    .replace(/[^a-zA-Z0-9\s]/g, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
}

/**
 * URL-safe slug from filename, with Cloudinary suffix removed.
 */
export function slugFromFilename(filename: string): string {
  const basename = filename.split("/").pop() ?? filename;
  const cleaned = stripCloudinarySuffix(basename);
  return cleaned
    .replace(/[_]+/g, " ")
    .replace(/[^a-zA-Z0-9\s-]/g, "")
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .join("-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Extract the original filename segment from a Cloudinary public_id.
 * products/chairs/Woodstock_Chair_ab12cd → Woodstock_Chair_ab12cd
 */
export function basenameFromPublicId(publicId: string): string {
  return publicId.split("/").pop() ?? publicId;
}
