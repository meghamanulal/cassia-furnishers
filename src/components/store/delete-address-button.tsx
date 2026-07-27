"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteAddress } from "@/actions/addresses";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export function DeleteAddressButton({ addressId }: { addressId: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    startTransition(async () => {
      const result = await deleteAddress(addressId);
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
      type="button"
      variant="ghost"
      size="sm"
      onClick={handleDelete}
      disabled={isPending}
    >
      Delete
    </Button>
  );
}
