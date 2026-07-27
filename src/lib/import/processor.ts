import { connectDB } from "@/lib/db/mongodb";
import { isCloudinaryConfigured } from "@/config/env";
import { uploadImageBuffer } from "@/lib/cloudinary";
import Product from "@/models/product.model";
import Category from "@/models/category.model";
import ImportBatch from "@/models/import-batch.model";
import { extractImagesFromZip } from "./zip-extractor";
import { clearCategoryCache } from "./category-resolver";
import {
  buildProductFromFolderFile,
  buildProductFromFlatFile,
  getDefaultProductFields,
} from "./product-builder";
import type { ImportProgress } from "./types";

const BATCH_SIZE = 10;

export async function processImportBatch(
  batchId: string,
  zipBuffer: Buffer,
  options: { useAiVision?: boolean } = {}
): Promise<void> {
  await connectDB();
  clearCategoryCache();

  const batch = await ImportBatch.findById(batchId);
  if (!batch) throw new Error("Import batch not found");

  try {
    const parsed = extractImagesFromZip(zipBuffer);

    if (parsed.files.length === 0) {
      await ImportBatch.findByIdAndUpdate(batchId, {
        status: "failed",
        importErrors: [
          { file: batch.filename, message: "No valid image files found in ZIP" },
        ],
      });
      return;
    }

    await ImportBatch.findByIdAndUpdate(batchId, {
      totalFiles: parsed.files.length,
      importMethod: parsed.importMethod,
      processedFiles: 0,
      createdProducts: 0,
      createdCategories: 0,
      importErrors: [],
    });

    const existingProducts = await Product.find({}, { slug: 1 }).lean();
    const existingSlugs = new Set(existingProducts.map((p) => p.slug));
    const createdCategoryIds = new Set<string>();

    let processedFiles = 0;
    let createdProducts = 0;
    const errors: { file: string; message: string }[] = [];

    for (let i = 0; i < parsed.files.length; i += BATCH_SIZE) {
      const chunk = parsed.files.slice(i, i + BATCH_SIZE);

      for (const file of chunk) {
        try {
          const built =
            parsed.hasFolders && file.folder
              ? await buildProductFromFolderFile(file, { existingSlugs })
              : await buildProductFromFlatFile(file, {
                  existingSlugs,
                  useAiVision: options.useAiVision,
                });

          let imageUrl: string;
          let publicId: string;

          if (isCloudinaryConfigured()) {
            const uploaded = await uploadImageBuffer(file.buffer, {
              folder: built.categorySlug,
              filename: built.slug,
              mimeType: file.mimeType,
            });
            imageUrl = uploaded.url;
            publicId = uploaded.publicId;
          } else if (process.env.NODE_ENV === "production") {
            throw new Error(
              "Cloudinary is required for product imports in production"
            );
          } else {
            imageUrl = `data:${file.mimeType};base64,${file.buffer.toString("base64")}`;
            publicId = `local/${built.slug}`;
          }

          const defaults = getDefaultProductFields();

          await Product.create({
            name: built.name,
            slug: built.slug,
            shortDescription: `Premium ${built.categoryName.toLowerCase().slice(0, -1) || built.categoryName} from Cassia Furnishers.`,
            description: `Imported product: ${built.name}. Part of our ${built.categoryName} collection.`,
            category: built.categoryId,
            categorySlug: built.categorySlug,
            images: [
              {
                url: imageUrl,
                publicId,
                alt: built.name,
                isPrimary: true,
                sortOrder: 0,
              },
            ],
            price: defaults.price,
            stock: defaults.stock,
            status: defaults.status,
            isNewArrival: defaults.isNewArrival,
            tags: [built.categorySlug, ...built.slug.split("-")],
            importMeta: {
              batchId: batch._id,
              originalFilename: built.originalFilename,
              importMethod: built.importMethod,
            },
          });

          await Category.findByIdAndUpdate(built.categoryId, {
            $inc: { productCount: 1 },
          });

          createdCategoryIds.add(built.categoryId);
          createdProducts++;
        } catch (err) {
          errors.push({
            file: file.relativePath,
            message:
              err instanceof Error ? err.message : "Unknown processing error",
          });
        }

        processedFiles++;
      }

      await ImportBatch.findByIdAndUpdate(batchId, {
        processedFiles,
        createdProducts,
        createdCategories: createdCategoryIds.size,
        importErrors: errors,
      });
    }

    await ImportBatch.findByIdAndUpdate(batchId, {
      status: errors.length === parsed.files.length ? "failed" : "completed",
      processedFiles,
      createdProducts,
      createdCategories: createdCategoryIds.size,
      importErrors: errors,
    });
  } catch (err) {
    await ImportBatch.findByIdAndUpdate(batchId, {
      status: "failed",
      importErrors: [
        {
          file: batch.filename,
          message: err instanceof Error ? err.message : "Import failed",
        },
      ],
    });
  }
}

export async function getImportProgress(
  batchId: string
): Promise<ImportProgress | null> {
  await connectDB();
  const batch = await ImportBatch.findById(batchId).lean();
  if (!batch) return null;

  const percentComplete =
    batch.totalFiles > 0
      ? Math.round((batch.processedFiles / batch.totalFiles) * 100)
      : 0;

  return {
    batchId: String(batch._id),
    status: batch.status,
    filename: batch.filename,
    totalFiles: batch.totalFiles,
    processedFiles: batch.processedFiles,
    createdProducts: batch.createdProducts,
    createdCategories: batch.createdCategories,
    importMethod: batch.importMethod,
    importErrors: batch.importErrors,
    percentComplete,
  };
}

export async function getRecentImports(limit = 10) {
  await connectDB();
  const batches = await ImportBatch.find()
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate("uploadedBy", "name email")
    .lean();

  return batches.map((b) => ({
    _id: String(b._id),
    filename: b.filename,
    status: b.status,
    totalFiles: b.totalFiles,
    processedFiles: b.processedFiles,
    createdProducts: b.createdProducts,
    createdCategories: b.createdCategories,
    importMethod: b.importMethod,
    errorCount: b.importErrors.length,
    createdAt: b.createdAt.toISOString(),
    uploadedBy: b.uploadedBy as { name?: string; email?: string } | null,
  }));
}
