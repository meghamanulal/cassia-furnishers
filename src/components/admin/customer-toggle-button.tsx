"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toggleCustomerStatus } from "@/actions/admin/customers";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export function CustomerToggleButton({
  userId,
  isActive,
}: {
  userId: string;
  isActive: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleToggle() {
    startTransition(async () => {
      const result = await toggleCustomerStatus(userId);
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
      onClick={handleToggle}
      disabled={isPending}
    >
      {isActive ? "Deactivate" : "Activate"}
    </Button>
  );
}
