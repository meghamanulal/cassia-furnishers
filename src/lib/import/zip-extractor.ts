import AdmZip from "adm-zip";
import path from "path";
import { ALLOWED_IMAGE_TYPES } from "@/lib/constants";
import type { ExtractedImageFile, ParsedZipStructure } from "./types";

const IMAGE_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp"]);

function getMimeType(filename: string): string {
  const ext = path.extname(filename).toLowerCase();
  const map: Record<string, string> = {
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".webp": "image/webp",
  };
  return map[ext] ?? "image/jpeg";
}

function isImageFile(filename: string): boolean {
  const ext = path.extname(filename).toLowerCase();
  if (!IMAGE_EXTENSIONS.has(ext)) return false;
  const mime = getMimeType(filename);
  return (ALLOWED_IMAGE_TYPES as readonly string[]).includes(mime);
}

const MAX_ENTRY_BYTES = 15 * 1024 * 1024; // 15 MB per image

function normalizePath(entryPath: string): string {
  return entryPath.replace(/\\/g, "/").replace(/^\/+/, "");
}

function isSafeZipPath(relativePath: string): boolean {
  const normalized = path.posix.normalize(relativePath);
  return (
    !normalized.startsWith("..") &&
    !path.isAbsolute(normalized) &&
    !normalized.includes("/../")
  );
}

/**
 * Extract image files from a ZIP buffer.
 * Skips macOS metadata (__MACOSX, .DS_Store) and hidden files.
 */
export function extractImagesFromZip(zipBuffer: Buffer): ParsedZipStructure {
  const zip = new AdmZip(zipBuffer);
  const entries = zip.getEntries();
  const files: ExtractedImageFile[] = [];

  for (const entry of entries) {
    if (entry.isDirectory) continue;

    const relativePath = normalizePath(entry.entryName);

    if (!isSafeZipPath(relativePath)) continue;

    if (entry.header.size > MAX_ENTRY_BYTES) continue;

    if (
      relativePath.startsWith("__MACOSX") ||
      relativePath.includes("/.") ||
      relativePath.startsWith(".") ||
      relativePath.endsWith(".DS_Store")
    ) {
      continue;
    }

    const filename = path.basename(relativePath);
    if (!isImageFile(filename)) continue;

    const parts = relativePath.split("/");
    const folder =
      parts.length > 1 ? parts[parts.length - 2].toLowerCase() : null;

    files.push({
      relativePath,
      filename,
      folder,
      buffer: entry.getData(),
      mimeType: getMimeType(filename),
    });
  }

  const hasFolders = files.some((f) => f.folder !== null);
  const importMethod = hasFolders ? "folder" : "ai";

  return { files, importMethod, hasFolders };
}
