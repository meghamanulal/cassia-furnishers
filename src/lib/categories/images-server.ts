import "server-only";

import fs from "node:fs";
import path from "node:path";
import { getCategoryImageUrl } from "@/lib/categories/images";

const CATEGORY_IMAGES_DIR = path.join(
  process.cwd(),
  "public",
  "category-images"
);

let mtimeIndex: Map<string, number> | null = null;

function getMtimeIndex(): Map<string, number> {
  if (mtimeIndex) return mtimeIndex;

  mtimeIndex = new Map();
  try {
    if (!fs.existsSync(CATEGORY_IMAGES_DIR)) return mtimeIndex;

    for (const file of fs.readdirSync(CATEGORY_IMAGES_DIR)) {
      if (!/\.(jpg|jpeg|png|webp)$/i.test(file)) continue;
      const urlPath = `/category-images/${file}`;
      mtimeIndex.set(
        urlPath,
        fs.statSync(path.join(CATEGORY_IMAGES_DIR, file)).mtimeMs
      );
    }
  } catch {
    // ignore — fall back to stable URLs without version query
  }

  return mtimeIndex;
}

function getFileMtime(urlPath: string): number {
  const base = urlPath.split("?")[0] ?? urlPath;
  return getMtimeIndex().get(base) ?? 0;
}

export function getCategoryImageUrlWithCache(slug: string): string | undefined {
  const base = getCategoryImageUrl(slug);
  if (!base) return undefined;
  const mtime = getFileMtime(base);
  return mtime > 0 ? `${base}?v=${Math.floor(mtime)}` : base;
}

export function getCategoryImageWithCache(
  slug: string,
  name: string
): { url: string; alt: string } | undefined {
  const url = getCategoryImageUrlWithCache(slug);
  if (!url) return undefined;
  return { url, alt: `${name} collection` };
}

/** Clear mtime cache after deploy or hot reload in dev. */
export function clearCategoryImageCache(): void {
  mtimeIndex = null;
}
