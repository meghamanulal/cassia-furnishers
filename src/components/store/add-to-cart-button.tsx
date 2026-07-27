"use client";

import { useState, useTransition } from "react";
import { addToCart } from "@/actions/cart";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { ShoppingBag } from "lucide-react";

interface AddToCartButtonProps {
  productId: string;
  disabled?: boolean;
  className?: string;
}

export function AddToCartButton({
  productId,
  disabled,
  className,
}: AddToCartButtonProps) {
  const [isPending, startTransition] = useTransition();
  const [quantity, setQuantity] = useState(1);

  function handleAdd() {
    startTransition(async () => {
      const result = await addToCart(productId, quantity);
      if (result.success) {
        toast.success("Added to cart");
      } else {
        toast.error(result.message ?? "Failed to add to cart");
      }
    });
  }

  return (
    <div className={`flex items-center gap-3 ${className ?? ""}`}>
      <div className="flex items-center rounded-lg border">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setQuantity(Math.max(1, quantity - 1))}
          disabled={quantity <= 1}
        >
          −
        </Button>
        <span className="w-8 text-center text-sm tabular-nums">{quantity}</span>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setQuantity(quantity + 1)}
        >
          +
        </Button>
      </div>
      <Button
        onClick={handleAdd}
        disabled={disabled || isPending}
        className="flex-1 gap-2 tracking-wide uppercase"
        size="lg"
      >
        <ShoppingBag className="size-4" />
        {isPending ? "Adding…" : "Add to Cart"}
      </Button>
    </div>
  );
}
