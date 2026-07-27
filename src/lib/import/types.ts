import type { ImportMethod } from "@/types";

export interface ExtractedImageFile {
  /** Path inside ZIP, e.g. "chairs/chair-black-modern.jpg" */
  relativePath: string;
  filename: string;
  /** Folder name if nested, null if flat */
  folder: string | null;
  buffer: Buffer;
  mimeType: string;
}

export interface ParsedZipStructure {
  files: ExtractedImageFile[];
  importMethod: ImportMethod;
  hasFolders: boolean;
}

export interface ResolvedCategory {
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  wasCreated: boolean;
}

export interface BuiltProduct {
  name: string;
  slug: string;
  categoryId: string;
  categorySlug: string;
  categoryName: string;
  originalFilename: string;
  imageBuffer: Buffer;
  mimeType: string;
  importMethod: ImportMethod;
}

export interface ProcessedImage {
  url: string;
  publicId: string;
}

export interface ImportProgress {
  batchId: string;
  status: "processing" | "completed" | "failed";
  filename: string;
  totalFiles: number;
  processedFiles: number;
  createdProducts: number;
  createdCategories: number;
  importMethod: ImportMethod;
  importErrors: { file: string; message: string }[];
  percentComplete: number;
}

export interface CloudinaryImportProgress {
  batchId: string;
  status: "processing" | "completed" | "failed";
  filename: string;
  totalFiles: number;
  processedFiles: number;
  createdProducts: number;
  skippedProducts: number;
  updatedProducts: number;
  importErrors: { file: string; message: string }[];
  percentComplete: number;
}
