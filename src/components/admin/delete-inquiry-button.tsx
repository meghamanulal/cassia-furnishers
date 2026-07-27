"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteInquiry } from "@/actions/admin/inquiries";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface DeleteInquiryButtonProps {
  inquiryId: string;
  onDeleted?: () => void;
  /** Redirect after delete (detail page). Set false for inline list delete. */
  redirect?: boolean;
  variant?: "button" | "icon";
  className?: string;
}

export function DeleteInquiryButton({
  inquiryId,
  onDeleted,
  redirect = true,
  variant = "button",
  className,
}: DeleteInquiryButtonProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    if (!confirm("Delete this inquiry? This cannot be undone.")) return;

    startTransition(async () => {
      const result = await deleteInquiry(inquiryId);
      if (result.success) {
        toast.success(result.message);
        onDeleted?.();
        if (redirect) {
          router.push("/admin/inquiries");
          router.refresh();
        }
      } else {
        toast.error(result.message);
      }
    });
  }

  if (variant === "icon") {
    return (
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        onClick={handleDelete}
        disabled={isPending}
        aria-label="Delete inquiry"
        className={cn(
          "text-muted-foreground hover:bg-destructive/10 hover:text-destructive",
          className
        )}
      >
        <Trash2 className="size-4" />
      </Button>
    );
  }

  return (
    <Button
      variant="destructive"
      size="sm"
      onClick={handleDelete}
      disabled={isPending}
      className={className}
    >
      {isPending ? "Deleting…" : "Delete Inquiry"}
    </Button>
  );
}
