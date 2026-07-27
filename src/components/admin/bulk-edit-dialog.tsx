"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { bulkEditProducts } from "@/actions/admin/products";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";

interface CategoryOption {
  _id: string;
  name: string;
}

interface BulkEditDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedIds: string[];
  categories: CategoryOption[];
}

export function BulkEditDialog({
  open,
  onOpenChange,
  selectedIds,
  categories,
}: BulkEditDialogProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [subcategoryId, setSubcategoryId] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [status, setStatus] = useState("");

  function handleSubmit() {
    const updates: {
      subcategoryId?: string;
      price?: number;
      stock?: number;
      status?: "active" | "archived" | "draft";
    } = {};

    if (subcategoryId) updates.subcategoryId = subcategoryId;
    if (price) updates.price = parseFloat(price);
    if (stock) updates.stock = parseInt(stock, 10);
    if (status) updates.status = status as "active" | "archived" | "draft";

    if (Object.keys(updates).length === 0) {
      toast.error("Set at least one field to update");
      return;
    }

    startTransition(async () => {
      const result = await bulkEditProducts(selectedIds, updates);
      if (result.success) {
        toast.success(result.message);
        onOpenChange(false);
        setSubcategoryId("");
        setPrice("");
        setStock("");
        setStatus("");
        router.refresh();
      } else {
        toast.error(result.message);
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Bulk edit {selectedIds.length} products</DialogTitle>
          <DialogDescription>
            Leave fields empty to keep current values. Only filled fields will be updated.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div>
            <Label htmlFor="bulk-category">Subcategory</Label>
            <select
              id="bulk-category"
              value={subcategoryId}
              onChange={(e) => setSubcategoryId(e.target.value)}
              className="mt-1 flex h-9 w-full rounded-lg border border-input bg-transparent px-3 text-sm"
            >
              <option value="">— No change —</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label htmlFor="bulk-price">Price (₹)</Label>
            <Input
              id="bulk-price"
              type="number"
              min={0}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="Leave empty to keep"
            />
          </div>
          <div>
            <Label htmlFor="bulk-stock">Stock</Label>
            <Input
              id="bulk-stock"
              type="number"
              min={0}
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              placeholder="Leave empty to keep"
            />
          </div>
          <div>
            <Label htmlFor="bulk-status">Status</Label>
            <select
              id="bulk-status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="mt-1 flex h-9 w-full rounded-lg border border-input bg-transparent px-3 text-sm"
            >
              <option value="">— No change —</option>
              <option value="active">Active</option>
              <option value="draft">Draft</option>
              <option value="archived">Inactive (Archived)</option>
            </select>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={isPending}>
            {isPending ? "Updating…" : "Apply changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
