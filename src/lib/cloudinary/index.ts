import { v2 as cloudinary } from "cloudinary";
import { env, isCloudinaryConfigured } from "@/config/env";

let configured = false;

export function ensureConfigured() {
  if (configured) return;
  if (!isCloudinaryConfigured()) {
    throw new Error(
      "Cloudinary is not configured. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET to .env.local"
    );
  }
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME!,
    api_key: env.CLOUDINARY_API_KEY!,
    api_secret: env.CLOUDINARY_API_SECRET!,
    secure: true,
  });
  configured = true;
}

export interface UploadResult {
  url: string;
  publicId: string;
  width?: number;
  height?: number;
}

export async function uploadImageBuffer(
  buffer: Buffer,
  options: {
    folder: string;
    filename: string;
    mimeType: string;
  }
): Promise<UploadResult> {
  ensureConfigured();

  const base64 = `data:${options.mimeType};base64,${buffer.toString("base64")}`;
  const sanitizedName = options.filename
    .replace(/\.[^/.]+$/, "")
    .replace(/[^a-zA-Z0-9_-]/g, "-");

  const result = await cloudinary.uploader.upload(base64, {
    folder: `cassia-furnishers/${options.folder}`,
    public_id: sanitizedName,
    overwrite: false,
    resource_type: "image",
    transformation: [
      { quality: "auto", fetch_format: "auto" },
      { width: 1200, crop: "limit" },
    ],
  });

  return {
    url: result.secure_url,
    publicId: result.public_id,
    width: result.width,
    height: result.height,
  };
}

export async function uploadImageBatch(
  items: {
    buffer: Buffer;
    folder: string;
    filename: string;
    mimeType: string;
  }[],
  concurrency = 5
): Promise<UploadResult[]> {
  const results: UploadResult[] = [];

  for (let i = 0; i < items.length; i += concurrency) {
    const batch = items.slice(i, i + concurrency);
    const batchResults = await Promise.all(
      batch.map((item) => uploadImageBuffer(item.buffer, item))
    );
    results.push(...batchResults);
  }

  return results;
}

export { isCloudinaryConfigured };
