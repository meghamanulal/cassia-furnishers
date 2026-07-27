import { connectDB } from "@/lib/db/mongodb";
import { isCloudinaryConfigured } from "@/config/env";
import { uploadImageBuffer } from "@/lib/cloudinary";
import { productNameFromFilename, slugFromFilename } from "@/lib/utils/filename";
import { ensureUniqueSlug } from "@/lib/utils/slug";
import Product from "@/models/product.model";
import Category from "@/models/category.model";
import ImportBatch from "@/models/import-batch.model";
import { syncCategoryProductCounts } from "@/lib/import/purge-products";

const DEFAULT_PRICE = 19999;
const DEFAULT_STOCK = 100;
const UPLOAD_CONCURRENCY = 5;
const DB_BATCH_SIZE = 50;

export interface BulkUploadFile {
  filename: string;
  buffer: Buffer;
  mimeType: string;
}

export interface BulkUploadProgress {
  batchId: string;
  status: "processing" | "completed" | "failed";
  totalFiles: number;
  processedFiles: number;
  createdProducts: number;
  skippedProducts: number;
  failedProducts: number;
  importErrors: { file: string; message: string }[];
  percentComplete: number;
}

function isImageFile(filename: string, mimeType: string): boolean {
  const ext = filename.split(".").pop()?.toLowerCase() ?? "";
  return (
    ["jpg", "jpeg", "png", "webp", "gif", "avif"].includes(ext) ||
    mimeType.startsWith("image/")
  );
}

async function updateBatch(
  batchId: string,
  data: Record<string, unknown>
) {
  await ImportBatch.findByIdAndUpdate(batchId, data);
}

export async function createBulkUploadBatch(
  uploadedBy: string,
  totalFiles: number
): Promise<string> {
  await connectDB();
  const batch = await ImportBatch.create({
    filename: "bulk-folder-upload",
    status: "processing",
    uploadedBy,
    totalFiles,
    processedFiles: 0,
    createdProducts: 0,
    skippedProducts: 0,
    updatedProducts: 0,
    createdCategories: 0,
    importMethod: "folder",
    importErrors: [],
  });
  return String(batch._id);
}

export async function processBulkUploadChunk(options: {
  batchId: string;
  categoryId: string;
  files: BulkUploadFile[];
}): Promise<{
  created: number;
  skipped: number;
  failed: number;
  errors: { file: string; message: string }[];
}> {
  await connectDB();

  if (!isCloudinaryConfigured()) {
    throw new Error(
      "Cloudinary is not configured. Add credentials to .env.local"
    );
  }

  const category = await Category.findById(options.categoryId);
  if (!category) {
    throw new Error("Category not found");
  }
  if (!category.parentCategory) {
    throw new Error("Bulk upload requires a subcategory");
  }
  const parentCategory = await Category.findById(category.parentCategory);
  if (!parentCategory) {
    throw new Error("Parent category not found");
  }

  const batch = await ImportBatch.findById(options.batchId);
  if (!batch) {
    throw new Error("Upload batch not found");
  }

  const existingSlugs = new Set(
    (await Product.find({}, { slug: 1 }).lean()).map((p) => p.slug)
  );

  const stats = { created: 0, skipped: 0, failed: 0, errors: [] as { file: string; message: string }[] };
  const pendingDocs: Record<string, unknown>[] = [];

  async function flushDocs() {
    if (pendingDocs.length === 0) return;
    await Product.bulkWrite(
      pendingDocs.map((doc) => ({ insertOne: { document: doc } })),
      { ordered: false }
    );
    pendingDocs.length = 0;
  }

  for (let i = 0; i < options.files.length; i += UPLOAD_CONCURRENCY) {
    const chunk = options.files.slice(i, i + UPLOAD_CONCURRENCY);

    await Promise.all(
      chunk.map(async (file) => {
        if (!isImageFile(file.filename, file.mimeType)) {
          stats.failed++;
          stats.errors.push({ file: file.filename, message: "Not an image file" });
          return;
        }

        try {
          const name = productNameFromFilename(file.filename);
          const baseSlug = slugFromFilename(file.filename);
          const slug = ensureUniqueSlug(baseSlug, [...existingSlugs]);

          if (existingSlugs.has(baseSlug) && slug !== baseSlug) {
            const existing = await Product.findOne({ slug: baseSlug }).lean();
            if (existing) {
              stats.skipped++;
              return;
            }
          }

          if (existingSlugs.has(slug)) {
            stats.skipped++;
            return;
          }

          const uploaded = await uploadImageBuffer(file.buffer, {
            folder: `products/${category.slug}`,
            filename: slug,
            mimeType: file.mimeType,
          });

          pendingDocs.push({
            name,
            slug,
            shortDescription: `Premium ${category.name.toLowerCase().replace(/s$/, "")} from Cassia Furnishers.`,
            description: `${name}. Part of our ${category.name} collection.`,
            parentCategory: parentCategory._id,
            parentCategorySlug: parentCategory.slug,
            subcategory: category._id,
            category: category._id,
            categorySlug: category.slug,
            images: [
              {
                url: uploaded.url,
                publicId: uploaded.publicId,
                alt: name,
                isPrimary: true,
                sortOrder: 0,
              },
            ],
            price: DEFAULT_PRICE,
            stock: DEFAULT_STOCK,
            status: "active",
            isNewArrival: true,
            tags: [category.slug, ...slug.split("-")],
            importMeta: {
              batchId: options.batchId,
              originalFilename: file.filename,
              importMethod: "folder",
            },
          });

          existingSlugs.add(slug);
          stats.created++;

          if (pendingDocs.length >= DB_BATCH_SIZE) {
            await flushDocs();
          }
        } catch (err) {
          stats.failed++;
          stats.errors.push({
            file: file.filename,
            message: err instanceof Error ? err.message : "Upload failed",
          });
        }
      })
    );
  }

  await flushDocs();
  await Category.findByIdAndUpdate(category._id, {
    $inc: { productCount: stats.created },
  });

  const newProcessed = batch.processedFiles + options.files.length;
  const newCreated = batch.createdProducts + stats.created;
  const newSkipped = (batch.skippedProducts ?? 0) + stats.skipped;
  const newFailed = (batch.updatedProducts ?? 0) + stats.failed;
  const allErrors = [...batch.importErrors, ...stats.errors].slice(-200);

  const isComplete = newProcessed >= batch.totalFiles;

  await updateBatch(options.batchId, {
    processedFiles: newProcessed,
    createdProducts: newCreated,
    skippedProducts: newSkipped,
    updatedProducts: newFailed,
    importErrors: allErrors,
    status: isComplete ? "completed" : "processing",
  });

  if (isComplete) {
    await syncCategoryProductCounts();
  }

  return stats;
}

export async function finalizeBulkUploadBatch(batchId: string) {
  await connectDB();
  await syncCategoryProductCounts();
  await updateBatch(batchId, { status: "completed" });
}

export async function getBulkUploadProgress(
  batchId: string
): Promise<BulkUploadProgress | null> {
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
    totalFiles: batch.totalFiles,
    processedFiles: batch.processedFiles,
    createdProducts: batch.createdProducts,
    skippedProducts: batch.skippedProducts ?? 0,
    failedProducts: batch.updatedProducts ?? 0,
    importErrors: batch.importErrors,
    percentComplete,
  };
}
