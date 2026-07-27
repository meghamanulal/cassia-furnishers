"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { updateOrderStatus } from "@/actions/admin/orders";
import { ORDER_STATUS_LABELS } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import type { OrderStatus } from "@/types";

interface OrderStatusFormProps {
  orderNumber: string;
  currentStatus: OrderStatus;
  trackingNumber?: string;
}

const statuses: OrderStatus[] = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
  "refunded",
];

export function OrderStatusForm({
  orderNumber,
  currentStatus,
  trackingNumber,
}: OrderStatusFormProps) {
  const router = useRouter();

  const [, formAction, isPending] = useActionState(
    async (_prev: unknown, formData: FormData) => {
      const result = await updateOrderStatus(orderNumber, formData);
      if (result.success) {
        toast.success(result.message);
        router.refresh();
      } else {
        toast.error(result.message);
      }
      return result;
    },
    null
  );

  return (
    <form action={formAction} className="space-y-4 rounded-xl border p-5">
      <h3 className="font-medium">Update Order Status</h3>
      <div>
        <Label htmlFor="status">Status</Label>
        <select
          id="status"
          name="status"
          defaultValue={currentStatus}
          className="mt-1 flex h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm"
        >
          {statuses.map((s) => (
            <option key={s} value={s}>{ORDER_STATUS_LABELS[s]}</option>
          ))}
        </select>
      </div>
      <div>
        <Label htmlFor="trackingNumber">Tracking Number</Label>
        <Input id="trackingNumber" name="trackingNumber" defaultValue={trackingNumber} />
      </div>
      <div>
        <Label htmlFor="note">Note (optional)</Label>
        <Textarea id="note" name="note" rows={2} placeholder="Internal note for status change" />
      </div>
      <Button type="submit" disabled={isPending}>
        {isPending ? "Updating…" : "Update Status"}
      </Button>
    </form>
  );
}
