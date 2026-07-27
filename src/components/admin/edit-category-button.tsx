"use client";

import { useState } from "react";
import { CategoryForm } from "@/components/admin/category-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface ParentOption {
  _id: string;
  name: string;
}

interface EditCategoryButtonProps {
  category: {
    _id: string;
    name: string;
    slug: string;
    description?: string;
    isActive: boolean;
    sortOrder: number;
    parentCategory?: string | null;
  };
  parents: ParentOption[];
}

export function EditCategoryButton({ category, parents }: EditCategoryButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="ghost" size="sm" />}>
        Edit
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Category</DialogTitle>
        </DialogHeader>
        <CategoryForm
          mode={category.parentCategory ? "subcategory" : "parent"}
          parents={parents}
          category={category}
          onSuccess={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
