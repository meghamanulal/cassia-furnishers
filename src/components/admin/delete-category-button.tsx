"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteCategory } from "@/actions/admin/categories";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export function DeleteCategoryButton({
  categoryId,
  productCount,
}: {
  categoryId: string;
  productCount: number;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    if (productCount > 0) {
      toast.error(`Cannot delete — ${productCount} products in this category`);
      return;
    }
    if (!confirm("Delete this category?")) return;

    startTransition(async () => {
      const result = await deleteCategory(categoryId);
      if (result.success) {
        toast.success(result.message);
        router.refresh();
      } else {
        toast.error(result.message);
      }
    });
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleDelete}
      disabled={isPending}
    >
      Delete
    </Button>
  );
}
