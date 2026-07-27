"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  submitProductCreate,
  submitProductUpdate,
  type AdminActionResult,
} from "@/actions/admin/products";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import Image from "next/image";

interface CategoryOption {
  _id: string;
  name: string;
  parentCategory?: string | null;
}

interface ProductImage {
  url: string;
  alt?: string;
  isPrimary?: boolean;
}

interface ProductFormProps {
  categories: CategoryOption[];
  product?: {
    _id: string;
    name: string;
    slug: string;
    description?: string;
    shortDescription?: string;
    parentCategoryId?: string;
    subcategoryId?: string;
    categoryId?: string;
    price: number;
    compareAtPrice?: number;
    stock: number;
    sku?: string;
    status: string;
    isFeatured: boolean;
    isNewArrival: boolean;
    isBestSeller: boolean;
    isTrending: boolean;
    materials?: string;
    colors?: string;
    size?: string;
    dimensions?: {
      width?: number;
      height?: number;
      depth?: number;
      unit?: "cm" | "in" | "mm";
    };
    imageUrl?: string;
    imageAlt?: string;
    images?: ProductImage[];
  };
}

const initialState: AdminActionResult = { success: false };

export function ProductForm({ categories, product }: ProductFormProps) {
  const router = useRouter();
  const isEdit = Boolean(product);

  const parents = useMemo(
    () => categories.filter((category) => !category.parentCategory),
    [categories]
  );

  const initialParentId =
    product?.parentCategoryId ??
    categories.find((category) => category._id === product?.subcategoryId)
      ?.parentCategory ??
    parents[0]?._id ??
    "";

  const [parentCategoryId, setParentCategoryId] = useState(initialParentId);

  const subcategories = useMemo(
    () =>
      categories.filter(
        (category) => category.parentCategory === parentCategoryId
      ),
    [categories, parentCategoryId]
  );

  const [images, setImages] = useState<ProductImage[]>(
    product?.images?.length
      ? product.images
      : product?.imageUrl
        ? [{ url: product.imageUrl, alt: product.imageAlt, isPrimary: true }]
        : [{ url: "", alt: "", isPrimary: true }]
  );

  const [isFeatured, setIsFeatured] = useState(product?.isFeatured ?? false);
  const [isNewArrival, setIsNewArrival] = useState(product?.isNewArrival ?? false);
  const [isBestSeller, setIsBestSeller] = useState(product?.isBestSeller ?? false);
  const [isTrending, setIsTrending] = useState(product?.isTrending ?? false);

  const serverAction = isEdit ? submitProductUpdate : submitProductCreate;

  const [state, formAction, isPending] = useActionState(serverAction, initialState);

  const imagesJson = useMemo(
    () => JSON.stringify(images.filter((img) => img.url.trim())),
    [images]
  );

  useEffect(() => {
    if (!state.message) return;
    if (state.success) {
      toast.success(state.message);
      router.refresh();
    } else {
      toast.error(state.message);
    }
  }, [state, router]);

  function updateImage(index: number, field: keyof ProductImage, value: string | boolean) {
    setImages((prev) =>
      prev.map((img, i) => (i === index ? { ...img, [field]: value } : img))
    );
  }

  function addImage() {
    setImages((prev) => [...prev, { url: "", alt: "", isPrimary: false }]);
  }

  function removeImage(index: number) {
    setImages((prev) => prev.filter((_, i) => i !== index));
  }

  function setPrimary(index: number) {
    setImages((prev) =>
      prev.map((img, i) => ({ ...img, isPrimary: i === index }))
    );
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    const validImages = images.filter((img) => img.url.trim());
    if (validImages.length === 0) {
      e.preventDefault();
      toast.error("Add at least one image URL");
      return;
    }
  }

  const defaultSubcategoryId =
    product?.subcategoryId ??
    product?.categoryId ??
    subcategories[0]?._id ??
    "";

  return (
    <form action={formAction} onSubmit={handleSubmit} className="mx-auto max-w-3xl space-y-8">
      {isEdit && (
        <input type="hidden" name="productId" value={product!._id} />
      )}

      <input type="hidden" name="imagesJson" value={imagesJson} readOnly />
      <input type="hidden" name="isFeatured" value={isFeatured ? "on" : ""} readOnly />
      <input type="hidden" name="isNewArrival" value={isNewArrival ? "on" : ""} readOnly />
      <input type="hidden" name="isBestSeller" value={isBestSeller ? "on" : ""} readOnly />
      <input type="hidden" name="isTrending" value={isTrending ? "on" : ""} readOnly />

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Label htmlFor="name">Product Name</Label>
          <Input id="name" name="name" defaultValue={product?.name} required />
        </div>
        <div>
          <Label htmlFor="slug">Slug</Label>
          <Input id="slug" name="slug" defaultValue={product?.slug} placeholder="auto-generated" />
        </div>
        <div>
          <Label htmlFor="parentCategoryId">Parent Category</Label>
          <select
            id="parentCategoryId"
            name="parentCategoryId"
            value={parentCategoryId}
            onChange={(event) => setParentCategoryId(event.target.value)}
            required
            className="flex h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm"
          >
            <option value="" disabled>
              Select parent
            </option>
            {parents.map((category) => (
              <option key={category._id} value={category._id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <Label htmlFor="subcategoryId">Subcategory</Label>
          <select
            id="subcategoryId"
            name="subcategoryId"
            key={parentCategoryId}
            defaultValue={defaultSubcategoryId}
            required
            className="flex h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm"
          >
            <option value="" disabled>
              Select subcategory
            </option>
            {subcategories.map((category) => (
              <option key={category._id} value={category._id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <Label htmlFor="price">Price (₹)</Label>
          <Input id="price" name="price" type="number" min={0} step="1" defaultValue={product?.price} required />
        </div>
        <div>
          <Label htmlFor="compareAtPrice">Compare Price</Label>
          <Input id="compareAtPrice" name="compareAtPrice" type="number" min={0} step="1" defaultValue={product?.compareAtPrice ?? ""} />
        </div>
        <div>
          <Label htmlFor="stock">Stock</Label>
          <Input id="stock" name="stock" type="number" min={0} step="1" defaultValue={product?.stock ?? 0} />
        </div>
        <div>
          <Label htmlFor="sku">SKU</Label>
          <Input id="sku" name="sku" defaultValue={product?.sku ?? ""} />
        </div>
        <div>
          <Label htmlFor="status">Status</Label>
          <select
            id="status"
            name="status"
            defaultValue={product?.status ?? "active"}
            className="flex h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm"
          >
            <option value="active">Active</option>
            <option value="draft">Draft</option>
            <option value="archived">Inactive (Archived)</option>
          </select>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <Label htmlFor="shortDescription">Short Description</Label>
          <Input id="shortDescription" name="shortDescription" defaultValue={product?.shortDescription ?? ""} />
        </div>
        <div>
          <Label htmlFor="description">Description</Label>
          <Textarea id="description" name="description" rows={5} defaultValue={product?.description ?? ""} />
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Label>Product Images</Label>
          <Button type="button" variant="outline" size="sm" onClick={addImage}>
            <Plus className="size-4" />
            Add image
          </Button>
        </div>
        {images.map((img, index) => (
          <div key={index} className="flex gap-4 rounded-lg border p-4">
            {img.url && (
              <div className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-muted">
                <Image src={img.url} alt="" fill className="object-cover" sizes="80px" unoptimized />
              </div>
            )}
            <div className="flex flex-1 flex-col gap-2">
              <Input
                placeholder="Image URL (Cloudinary or external)"
                value={img.url}
                onChange={(e) => updateImage(index, "url", e.target.value)}
              />
              <Input
                placeholder="Alt text"
                value={img.alt ?? ""}
                onChange={(e) => updateImage(index, "alt", e.target.value)}
              />
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant={img.isPrimary ? "default" : "outline"}
                  size="sm"
                  onClick={() => setPrimary(index)}
                >
                  Primary
                </Button>
                {images.length > 1 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeImage(index)}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="materials">Materials (comma-separated)</Label>
          <Input id="materials" name="materials" defaultValue={product?.materials ?? ""} />
        </div>
        <div>
          <Label htmlFor="colors">Colors (comma-separated)</Label>
          <Input id="colors" name="colors" defaultValue={product?.colors ?? ""} />
        </div>
      </div>

      <div className="space-y-4 rounded-xl border p-5">
        <div>
          <h3 className="font-medium">Size &amp; Dimensions</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Optional size label and measurements shown on the product page.
          </p>
        </div>
        <div>
          <Label htmlFor="size">Size</Label>
          <Input
            id="size"
            name="size"
            placeholder="e.g. Standard, King, 6-Seater"
            defaultValue={product?.size ?? ""}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Label htmlFor="dimensionWidth">Width</Label>
            <Input
              id="dimensionWidth"
              name="dimensionWidth"
              type="number"
              min={0}
              step="0.1"
              placeholder="0"
              defaultValue={product?.dimensions?.width ?? ""}
            />
          </div>
          <div>
            <Label htmlFor="dimensionHeight">Height</Label>
            <Input
              id="dimensionHeight"
              name="dimensionHeight"
              type="number"
              min={0}
              step="0.1"
              placeholder="0"
              defaultValue={product?.dimensions?.height ?? ""}
            />
          </div>
          <div>
            <Label htmlFor="dimensionDepth">Depth</Label>
            <Input
              id="dimensionDepth"
              name="dimensionDepth"
              type="number"
              min={0}
              step="0.1"
              placeholder="0"
              defaultValue={product?.dimensions?.depth ?? ""}
            />
          </div>
          <div>
            <Label htmlFor="dimensionUnit">Unit</Label>
            <select
              id="dimensionUnit"
              name="dimensionUnit"
              defaultValue={product?.dimensions?.unit ?? "cm"}
              className="flex h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm"
            >
              <option value="cm">cm</option>
              <option value="in">in</option>
              <option value="mm">mm</option>
            </select>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-6">
        <label className="flex items-center gap-2 text-sm">
          <Checkbox checked={isFeatured} onCheckedChange={(v) => setIsFeatured(Boolean(v))} />
          Featured
        </label>
        <label className="flex items-center gap-2 text-sm">
          <Checkbox checked={isNewArrival} onCheckedChange={(v) => setIsNewArrival(Boolean(v))} />
          New Arrival
        </label>
        <label className="flex items-center gap-2 text-sm">
          <Checkbox checked={isBestSeller} onCheckedChange={(v) => setIsBestSeller(Boolean(v))} />
          Best Seller
        </label>
        <label className="flex items-center gap-2 text-sm">
          <Checkbox checked={isTrending} onCheckedChange={(v) => setIsTrending(Boolean(v))} />
          Trending
        </label>
      </div>

      <Button type="submit" disabled={isPending || subcategories.length === 0}>
        {isPending ? "Saving…" : isEdit ? "Update Product" : "Create Product"}
      </Button>
      {subcategories.length === 0 && (
        <p className="text-sm text-muted-foreground">
          Create a subcategory under the selected parent before adding products.
        </p>
      )}
    </form>
  );
}
