import { after, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db/mongodb";
import { isCloudinaryConfigured } from "@/config/env";
import {
  createBulkUploadBatch,
  processBulkUploadChunk,
  finalizeBulkUploadBatch,
} from "@/lib/import/bulk-upload-processor";
import { revalidatePath } from "next/cache";

export const maxDuration = 300;

const MAX_FILES_PER_CHUNK = 25;
const MAX_FILE_BYTES = 15 * 1024 * 1024;

async function requireAdmin() {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") return null;
  return session.user;
}

export async function POST(request: Request) {
  const user = await requireAdmin();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isCloudinaryConfigured()) {
    return NextResponse.json(
      { error: "Cloudinary is not configured" },
      { status: 503 }
    );
  }

  try {
    const formData = await request.formData();
    const categoryId = formData.get("categoryId") as string | null;
    const batchId = formData.get("batchId") as string | null;
    const totalFiles = parseInt(String(formData.get("totalFiles") ?? "0"), 10);
    const isFinalChunk = formData.get("isFinalChunk") === "true";

    if (!categoryId) {
      return NextResponse.json({ error: "Category is required" }, { status: 400 });
    }

    const fileEntries = formData.getAll("files");
    if (fileEntries.length === 0) {
      return NextResponse.json({ error: "No files provided" }, { status: 400 });
    }

    if (fileEntries.length > MAX_FILES_PER_CHUNK) {
      return NextResponse.json(
        { error: `Max ${MAX_FILES_PER_CHUNK} files per chunk` },
        { status: 400 }
      );
    }

    const files = [];
    for (const entry of fileEntries) {
      if (!(entry instanceof File)) continue;
      if (entry.size > MAX_FILE_BYTES) {
        return NextResponse.json(
          { error: `File ${entry.name} exceeds 15MB limit` },
          { status: 400 }
        );
      }
      const buffer = Buffer.from(await entry.arrayBuffer());
      files.push({
        filename: entry.name,
        buffer,
        mimeType: entry.type || "image/jpeg",
      });
    }

    await connectDB();

    let activeBatchId = batchId;
    if (!activeBatchId) {
      activeBatchId = await createBulkUploadBatch(
        user.id!,
        totalFiles || files.length
      );
    }

    const result = await processBulkUploadChunk({
      batchId: activeBatchId,
      categoryId,
      files,
    });

    if (isFinalChunk) {
      after(async () => {
        await finalizeBulkUploadBatch(activeBatchId!);
        revalidatePath("/admin/products");
        revalidatePath("/shop", "layout");
      });
    }

    return NextResponse.json({
      success: true,
      data: {
        batchId: activeBatchId,
        ...result,
      },
    });
  } catch (error) {
    console.error("Bulk upload error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Bulk upload failed",
      },
      { status: 500 }
    );
  }
}
