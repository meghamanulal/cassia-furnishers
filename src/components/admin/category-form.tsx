"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { createCategory, updateCategory } from "@/actions/admin/categories";
import type { AdminActionResult } from "@/actions/admin/products";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";

interface ParentOption {
  _id: string;
  name: string;
}

interface CategoryFormProps {
  mode?: "parent" | "subcategory";
  parents?: ParentOption[];
  category?: {
    _id: string;
    name: string;
    slug: string;
    description?: string;
    isActive: boolean;
    sortOrder: number;
    parentCategory?: string | null;
  };
  onSuccess?: () => void;
}

export function CategoryForm({
  mode = "parent",
  parents = [],
  category,
  onSuccess,
}: CategoryFormProps) {
  const router = useRouter();
  const isEdit = Boolean(category);
  const isSubcategory =
    mode === "subcategory" || Boolean(category?.parentCategory);

  const action = isEdit
    ? updateCategory.bind(null, category!._id)
    : createCategory;

  const [, formAction, isPending] = useActionState(
    async (prev: AdminActionResult, formData: FormData) => {
      const result = await action(formData);
      if (result.success) {
        toast.success(result.message);
        onSuccess?.();
        router.refresh();
      } else {
        toast.error(result.message);
      }
      return result;
    },
    { success: false }
  );

  return (
    <form action={formAction} className="space-y-4">
      {isSubcategory && (
        <div>
          <Label htmlFor="parentCategoryId">Parent Category</Label>
          <select
            id="parentCategoryId"
            name="parentCategoryId"
            defaultValue={category?.parentCategory ?? ""}
            required
            className="mt-1 flex h-9 w-full rounded-lg border border-input bg-transparent px-3 text-sm"
          >
            <option value="" disabled>
              Select parent
            </option>
            {parents.map((parent) => (
              <option key={parent._id} value={parent._id}>
                {parent.name}
              </option>
            ))}
          </select>
        </div>
      )}

      <div>
        <Label htmlFor="name">Name</Label>
        <Input id="name" name="name" defaultValue={category?.name} required />
      </div>
      <div>
        <Label htmlFor="slug">Slug</Label>
        <Input
          id="slug"
          name="slug"
          defaultValue={category?.slug}
          placeholder="auto-generated"
        />
      </div>
      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          name="description"
          rows={2}
          defaultValue={category?.description}
        />
      </div>
      <div>
        <Label htmlFor="sortOrder">Sort Order</Label>
        <Input
          id="sortOrder"
          name="sortOrder"
          type="number"
          defaultValue={category?.sortOrder ?? 0}
        />
      </div>
      <div className="flex items-center gap-2">
        <Checkbox
          id="isActive"
          name="isActive"
          defaultChecked={category?.isActive ?? true}
        />
        <Label htmlFor="isActive">Active</Label>
      </div>
      <Button type="submit" disabled={isPending}>
        {isPending
          ? "Saving…"
          : isEdit
            ? "Update"
            : isSubcategory
              ? "Create Subcategory"
              : "Create Parent Category"}
      </Button>
    </form>
  );
}
