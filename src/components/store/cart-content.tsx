"use client";

import { useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  updateCartQuantity,
  removeFromCart,
  applyCoupon,
  removeCoupon,
} from "@/actions/cart";
import { formatPrice } from "@/lib/utils/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import type { CartSummary } from "@/types/product";
import { toast } from "sonner";
import { Minus, Plus, Trash2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface CartContentProps {
  initialCart: CartSummary;
}

export function CartContent({ initialCart }: CartContentProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function refresh() {
    router.refresh();
  }

  function handleQuantityChange(productId: string, quantity: number) {
    startTransition(async () => {
      const result = await updateCartQuantity(productId, quantity);
      if (!result.success) toast.error(result.message);
      else refresh();
    });
  }

  function handleRemove(productId: string) {
    startTransition(async () => {
      await removeFromCart(productId);
      toast.success("Removed from cart");
      refresh();
    });
  }

  function handleCoupon(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const code = formData.get("coupon") as string;
    startTransition(async () => {
      const result = await applyCoupon(code);
      if (result.success) {
        toast.success(result.message);
        refresh();
      } else toast.error(result.message);
    });
  }

  if (initialCart.items.length === 0) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center text-center">
        <p className="font-heading text-2xl font-light">Your cart is empty</p>
        <p className="mt-2 text-muted-foreground">
          Discover our premium furniture collection.
        </p>
        <Button
          render={<Link href="/shop" />}
          className="mt-6"
          nativeButton={false}
        >
          Continue Shopping
        </Button>
      </div>
    );
  }

  return (
    <div className="grid gap-12 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <AnimatePresence mode="popLayout" initial={false}>
        {initialCart.items.map((item) => (
          <motion.div
            key={item.productId}
            layout
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 16, height: 0 }}
            transition={{ duration: 0.3 }}
            className="flex gap-4 border-b pb-6 last:border-0"
          >
            <Link
              href={`/product/${item.slug}`}
              className="relative size-24 shrink-0 overflow-hidden rounded-lg bg-muted"
            >
              {item.image && (
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  className="object-cover"
                />
              )}
            </Link>
            <div className="flex flex-1 flex-col">
              <Link
                href={`/product/${item.slug}`}
                className="font-heading text-lg font-light hover:text-primary"
              >
                {item.name}
              </Link>
              <p className="text-sm text-muted-foreground">
                {formatPrice(item.price)}
              </p>
              <div className="mt-auto flex items-center justify-between pt-3">
                <div className="flex items-center rounded-lg border">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8"
                    onClick={() =>
                      handleQuantityChange(item.productId, item.quantity - 1)
                    }
                    disabled={isPending || item.quantity <= 1}
                  >
                    <Minus className="size-3" />
                  </Button>
                  <span className="w-8 text-center text-sm">{item.quantity}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8"
                    onClick={() =>
                      handleQuantityChange(item.productId, item.quantity + 1)
                    }
                    disabled={isPending || item.quantity >= item.stock}
                  >
                    <Plus className="size-3" />
                  </Button>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-medium">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleRemove(item.productId)}
                    disabled={isPending}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
        </AnimatePresence>
      </div>

      <div className="lg:sticky lg:top-24 lg:self-start">
        <div className="rounded-xl border p-6">
          <h2 className="font-heading text-xl font-light">Summary</h2>
          <div className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span>{formatPrice(initialCart.subtotal)}</span>
            </div>
            {initialCart.couponDiscount > 0 && (
              <div className="flex justify-between text-green-600">
                <span>Discount</span>
                <span>−{formatPrice(initialCart.couponDiscount)}</span>
              </div>
            )}
          </div>
          <Separator className="my-4" />
          <div className="flex justify-between font-medium">
            <span>Total</span>
            <span>{formatPrice(initialCart.total)}</span>
          </div>

          <form onSubmit={handleCoupon} className="mt-4 flex gap-2">
            <Input
              name="coupon"
              placeholder="Coupon code"
              defaultValue={initialCart.couponCode}
            />
            <Button type="submit" variant="outline" disabled={isPending}>
              Apply
            </Button>
          </form>
          {initialCart.couponCode && (
            <Button
              variant="ghost"
              size="sm"
              className="mt-2 w-full"
              onClick={() =>
                startTransition(async () => {
                  await removeCoupon();
                  toast.success("Coupon removed");
                })
              }
            >
              Remove coupon
            </Button>
          )}

          <Button
            render={<Link href="/checkout" />}
            className="mt-6 w-full tracking-wide uppercase"
            size="lg"
            nativeButton={false}
          >
            Checkout
          </Button>
        </div>
      </div>
    </div>
  );
}
