import type { Metadata } from "next";
import Link from "next/link";
import { getAdminCategories } from "@/actions/admin/categories";
import { isCloudinaryConfigured } from "@/config/env";
import { BulkFolderUploader } from "@/components/admin/bulk-folder-uploader";
import { adminMetadata } from "@/lib/seo/admin-metadata";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = adminMetadata(
  "Bulk Upload",
  "/admin/products/bulk-upload"
);

export default async function BulkUploadPage() {
  const { flat: categories } = await getAdminCategories();

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Button
            render={<Link href="/admin/products" />}
            variant="ghost"
            size="sm"
            nativeButton={false}
            className="mb-4 -ml-2"
          >
            <ArrowLeft className="size-4" />
            Back to Products
          </Button>
          <h1 className="font-heading text-3xl font-light tracking-tight">
            Bulk Upload
          </h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            Upload an entire folder of product images. Each image is uploaded to
            Cloudinary and created as a product in MongoDB automatically.
          </p>
        </div>
      </div>

      <BulkFolderUploader
        categories={categories
          .filter((category) => category.parentCategory)
          .map((category) => ({ _id: category._id, name: category.name }))}
        cloudinaryConfigured={isCloudinaryConfigured()}
      />
    </div>
  );
}
