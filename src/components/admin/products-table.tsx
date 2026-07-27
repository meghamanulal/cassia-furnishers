"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { bulkUpdateProducts, deleteProduct } from "@/actions/admin/products";
import { BulkEditDialog } from "@/components/admin/bulk-edit-dialog";
import { formatPrice } from "@/lib/utils/format";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "sonner";
import { Pencil, Trash2, SlidersHorizontal } from "lucide-react";

interface ProductRow {
  _id: string;
  name: string;
  slug: string;
  price: number;
  stock: number;
  status: string;
  isFeatured: boolean;
  categoryName?: string;
  image?: string;
}

interface CategoryOption {
  _id: string;
  name: string;
}

interface ProductsTableProps {
  products: ProductRow[];
  categories: CategoryOption[];
}

export function ProductsTable({ products, categories }: ProductsTableProps) {
  const router = useRouter();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [bulkEditOpen, setBulkEditOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  function toggleAll() {
    if (selected.size === products.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(products.map((p) => p._id)));
    }
  }

  function toggleOne(id: string) {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelected(next);
  }

  function handleBulk(action: "activate" | "archive" | "delete" | "feature") {
    startTransition(async () => {
      const result = await bulkUpdateProducts([...selected], action);
      if (result.success) {
        toast.success(result.message);
        setSelected(new Set());
        router.refresh();
      } else {
        toast.error(result.message);
      }
    });
  }

  function handleDelete(id: string) {
    if (!confirm("Delete this product?")) return;
    startTransition(async () => {
      const result = await deleteProduct(id);
      if (result.success) {
        toast.success(result.message);
        router.refresh();
      } else {
        toast.error(result.message);
      }
    });
  }

  return (
    <div className="space-y-4">
      {selected.size > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-lg border bg-muted/50 p-3">
          <span className="text-sm font-medium">{selected.size} selected</span>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setBulkEditOpen(true)}
            disabled={isPending}
          >
            <SlidersHorizontal className="size-4" />
            Bulk Edit
          </Button>
          <Button size="sm" variant="outline" onClick={() => handleBulk("activate")} disabled={isPending}>
            Activate
          </Button>
          <Button size="sm" variant="outline" onClick={() => handleBulk("archive")} disabled={isPending}>
            Deactivate
          </Button>
          <Button size="sm" variant="outline" onClick={() => handleBulk("feature")} disabled={isPending}>
            Feature
          </Button>
          <Button size="sm" variant="destructive" onClick={() => handleBulk("delete")} disabled={isPending}>
            Delete
          </Button>
        </div>
      )}

      <BulkEditDialog
        open={bulkEditOpen}
        onOpenChange={setBulkEditOpen}
        selectedIds={[...selected]}
        categories={categories}
      />

      <div className="rounded-xl border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10">
                <Checkbox
                  checked={selected.size === products.length && products.length > 0}
                  onCheckedChange={toggleAll}
                />
              </TableHead>
              <TableHead>Product</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Stock</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-24">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="py-12 text-center text-muted-foreground">
                  No products found
                </TableCell>
              </TableRow>
            ) : (
              products.map((product) => (
                <TableRow key={product._id}>
                  <TableCell>
                    <Checkbox
                      checked={selected.has(product._id)}
                      onCheckedChange={() => toggleOne(product._id)}
                    />
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-muted">
                        {product.image ? (
                          <Image
                            src={product.image}
                            alt=""
                            fill
                            className="object-cover"
                            sizes="48px"
                          />
                        ) : (
                          <div className="flex size-full items-center justify-center text-xs text-muted-foreground">
                            —
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-medium">{product.name}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          {product.slug}
                        </p>
                        {product.isFeatured && (
                          <Badge variant="secondary" className="mt-1 text-[10px]">
                            Featured
                          </Badge>
                        )}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{product.categoryName ?? "—"}</TableCell>
                  <TableCell>{formatPrice(product.price)}</TableCell>
                  <TableCell>
                    <span className={product.stock <= 5 ? "font-medium text-amber-600" : ""}>
                      {product.stock}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge variant={product.status === "active" ? "default" : "secondary"}>
                      {product.status === "active" ? "Active" : product.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button
                        render={<Link href={`/admin/products/${product._id}`} />}
                        variant="ghost"
                        size="icon"
                        nativeButton={false}
                        title="Edit"
                      >
                        <Pencil className="size-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(product._id)}
                        disabled={isPending}
                        title="Delete"
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
