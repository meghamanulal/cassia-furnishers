"use client";

import { useCallback, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Upload,
  FolderOpen,
  Loader2,
  CheckCircle,
  AlertCircle,
  ImageIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { toast } from "sonner";
import type { BulkUploadProgress } from "@/lib/import/bulk-upload-processor";

const CHUNK_SIZE = 25;
const IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);

interface CategoryOption {
  _id: string;
  name: string;
}

interface BulkFolderUploaderProps {
  categories: CategoryOption[];
  cloudinaryConfigured: boolean;
}

function isImageFile(file: File): boolean {
  if (IMAGE_TYPES.has(file.type)) return true;
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  return ["jpg", "jpeg", "png", "webp", "gif", "avif"].includes(ext);
}

async function readEntryFiles(entry: FileSystemEntry): Promise<File[]> {
  if (entry.isFile) {
    return new Promise((resolve) => {
      (entry as FileSystemFileEntry).file(
        (file) => resolve(isImageFile(file) ? [file] : []),
        () => resolve([])
      );
    });
  }

  if (entry.isDirectory) {
    const reader = (entry as FileSystemDirectoryEntry).createReader();
    const files: File[] = [];

    const readBatch = (): Promise<void> =>
      new Promise((resolve) => {
        reader.readEntries(async (entries) => {
          if (entries.length === 0) {
            resolve();
            return;
          }
          for (const child of entries) {
            files.push(...(await readEntryFiles(child)));
          }
          await readBatch();
          resolve();
        });
      });

    await readBatch();
    return files;
  }

  return [];
}

export function BulkFolderUploader({
  categories,
  cloudinaryConfigured,
}: BulkFolderUploaderProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [categoryId, setCategoryId] = useState(categories[0]?._id ?? "");
  const [files, setFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState<BulkUploadProgress | null>(null);

  const handleFiles = useCallback((incoming: File[]) => {
    const images = incoming.filter(isImageFile);
    setFiles(images);
    if (images.length === 0) {
      toast.error("No image files found in selection");
    }
  }, []);

  async function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setIsDragging(false);

    const collected: File[] = [];

    for (const item of Array.from(e.dataTransfer.items)) {
      const entry = item.webkitGetAsEntry?.();
      if (entry) {
        collected.push(...(await readEntryFiles(entry)));
      } else if (item.kind === "file") {
        const file = item.getAsFile();
        if (file && isImageFile(file)) collected.push(file);
      }
    }

    handleFiles(collected);
  }

  async function uploadAll() {
    if (!categoryId) {
      toast.error("Select a category first");
      return;
    }
    if (files.length === 0) {
      toast.error("Add a folder with images first");
      return;
    }

    setIsUploading(true);
    setProgress(null);

    const chunks: File[][] = [];
    for (let i = 0; i < files.length; i += CHUNK_SIZE) {
      chunks.push(files.slice(i, i + CHUNK_SIZE));
    }

    let batchId: string | undefined;
    let totalCreated = 0;
    let totalSkipped = 0;
    let totalFailed = 0;

    try {
      for (let i = 0; i < chunks.length; i++) {
        const chunk = chunks[i]!;
        const formData = new FormData();
        formData.append("categoryId", categoryId);
        formData.append("totalFiles", String(files.length));
        if (batchId) formData.append("batchId", batchId);
        if (i === chunks.length - 1) formData.append("isFinalChunk", "true");

        for (const file of chunk) {
          formData.append("files", file, file.name);
        }

        const res = await fetch("/api/admin/products/bulk-upload", {
          method: "POST",
          body: formData,
        });

        const json = await res.json();
        if (!res.ok) {
          throw new Error(json.error ?? "Upload chunk failed");
        }

        batchId = json.data.batchId;
        totalCreated += json.data.created ?? 0;
        totalSkipped += json.data.skipped ?? 0;
        totalFailed += json.data.failed ?? 0;

        setProgress({
          batchId: batchId!,
          status: i === chunks.length - 1 ? "completed" : "processing",
          totalFiles: files.length,
          processedFiles: Math.min((i + 1) * CHUNK_SIZE, files.length),
          createdProducts: totalCreated,
          skippedProducts: totalSkipped,
          failedProducts: totalFailed,
          importErrors: [],
          percentComplete: Math.round(
            (Math.min((i + 1) * CHUNK_SIZE, files.length) / files.length) * 100
          ),
        });
      }

      toast.success(
        `Upload complete: ${totalCreated} created, ${totalSkipped} skipped, ${totalFailed} failed`
      );
      setFiles([]);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setIsUploading(false);
    }
  }

  if (!cloudinaryConfigured) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Cloudinary required</CardTitle>
          <CardDescription>
            Add Cloudinary credentials to .env.local to enable bulk uploads.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Category</CardTitle>
          <CardDescription>
            All products from this upload will be assigned to one category.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Label htmlFor="bulk-category">Category</Label>
          <select
            id="bulk-category"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            disabled={isUploading}
            className="mt-2 flex h-9 w-full max-w-sm rounded-lg border border-input bg-transparent px-3 text-sm"
          >
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FolderOpen className="size-5" />
            Upload product folder
          </CardTitle>
          <CardDescription>
            Drag a folder from your computer or browse. Each image becomes one
            product — name and slug are generated from the filename.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
            className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-16 transition-colors ${
              isDragging
                ? "border-primary bg-primary/5"
                : "border-border hover:border-primary/50 hover:bg-muted/30"
            }`}
          >
            <Upload className="mb-4 size-10 text-muted-foreground" />
            <p className="font-medium">Drop folder here</p>
            <p className="mt-1 text-sm text-muted-foreground">
              or click to browse
            </p>
            <p className="mt-3 text-xs text-muted-foreground">
              JPG, PNG, WebP, GIF · up to 15 MB per file
            </p>
          </div>

          <input
            ref={inputRef}
            type="file"
            multiple
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              handleFiles(Array.from(e.target.files ?? []));
              e.target.value = "";
            }}
            {...({ webkitdirectory: "", directory: "" } as React.InputHTMLAttributes<HTMLInputElement>)}
          />

          {files.length > 0 && (
            <div className="rounded-lg border bg-muted/30 p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ImageIcon className="size-4 text-primary" />
                  <span className="font-medium">{files.length} images ready</span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setFiles([])}
                  disabled={isUploading}
                >
                  Clear
                </Button>
              </div>
              <ul className="mt-3 max-h-40 space-y-1 overflow-y-auto text-xs text-muted-foreground">
                {files.slice(0, 20).map((f) => (
                  <li key={f.name}>{f.name}</li>
                ))}
                {files.length > 20 && (
                  <li>…and {files.length - 20} more</li>
                )}
              </ul>
            </div>
          )}

          <Button
            onClick={uploadAll}
            disabled={isUploading || files.length === 0 || !categoryId}
            className="w-full sm:w-auto"
          >
            {isUploading ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Uploading…
              </>
            ) : (
              <>
                <Upload className="size-4" />
                Upload {files.length > 0 ? `${files.length} products` : ""}
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {progress && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              {progress.status === "processing" ? (
                <Loader2 className="size-5 animate-spin" />
              ) : progress.failedProducts > 0 ? (
                <AlertCircle className="size-5 text-amber-500" />
              ) : (
                <CheckCircle className="size-5 text-green-600" />
              )}
              Upload progress
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full bg-primary transition-all duration-300"
                style={{ width: `${progress.percentComplete}%` }}
              />
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-5">
              <div>
                <p className="text-muted-foreground">Total</p>
                <p className="font-medium">{progress.totalFiles}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Uploaded</p>
                <p className="font-medium">{progress.processedFiles}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Created</p>
                <p className="font-medium text-green-600">
                  {progress.createdProducts}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Skipped</p>
                <p className="font-medium">{progress.skippedProducts}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Failed</p>
                <p className="font-medium text-destructive">
                  {progress.failedProducts}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
