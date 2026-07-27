import {
  generateProductName,
  generateSlug,
  ensureUniqueSlug,
} from "@/lib/utils/slug";
import {
  categorizeByFilename,
  buildProductFromAnalysis,
  analyzeImageWithVision,
} from "@/lib/ai/vision-categorizer";
import { env } from "@/config/env";
import { resolveCategory, resolveCategoryFromFolder } from "./category-resolver";
import type { BuiltProduct, ExtractedImageFile } from "./types";
import type { ImportMethod } from "@/types";

const DEFAULT_PRICE = 19999;
const DEFAULT_STOCK = 15;

export interface ProductBuildOptions {
  existingSlugs: Set<string>;
  useAiVision?: boolean;
}

/**
 * Build product metadata from a folder-structured image file.
 */
export async function buildProductFromFolderFile(
  file: ExtractedImageFile,
  options: ProductBuildOptions
): Promise<BuiltProduct> {
  if (!file.folder) {
    throw new Error("Folder-based build requires a folder path");
  }

  const category = await resolveCategoryFromFolder(file.folder);
  const name = generateProductName(file.filename);
  const baseSlug = generateSlug(file.filename);
  const slug = ensureUniqueSlug(baseSlug, [...options.existingSlugs]);
  options.existingSlugs.add(slug);

  return {
    name,
    slug,
    categoryId: category.categoryId,
    categorySlug: category.categorySlug,
    categoryName: category.categoryName,
    originalFilename: file.relativePath,
    imageBuffer: file.buffer,
    mimeType: file.mimeType,
    importMethod: "folder",
  };
}

/**
 * Build product metadata from a flat image file using AI or heuristics.
 */
export async function buildProductFromFlatFile(
  file: ExtractedImageFile,
  options: ProductBuildOptions
): Promise<BuiltProduct> {
  let analysis;

  if (options.useAiVision && env.OPENAI_API_KEY) {
    try {
      analysis = await analyzeImageWithVision(
        file.buffer,
        { apiKey: env.OPENAI_API_KEY },
        file.filename
      );
    } catch {
      analysis = categorizeByFilename(file.filename);
    }
  } else {
    analysis = categorizeByFilename(file.filename);
  }

  const { name, slug: baseSlug, categoryName } = buildProductFromAnalysis(
    file.filename,
    analysis
  );

  const category = await resolveCategory(categoryName);
  const slug = ensureUniqueSlug(baseSlug, [...options.existingSlugs]);
  options.existingSlugs.add(slug);

  return {
    name,
    slug,
    categoryId: category.categoryId,
    categorySlug: category.categorySlug,
    categoryName: category.categoryName,
    originalFilename: file.relativePath,
    imageBuffer: file.buffer,
    mimeType: file.mimeType,
    importMethod: "ai" as ImportMethod,
  };
}

export function getDefaultProductFields() {
  return {
    price: DEFAULT_PRICE,
    stock: DEFAULT_STOCK,
    status: "active" as const,
    isNewArrival: true,
  };
}
