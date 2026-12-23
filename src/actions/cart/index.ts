"use server";

import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/db/mongodb";
import { getOrCreateCart, getCartSummary } from "@/lib/cart";
import Product from "@/models/product.model";
import Coupon from "@/models/coupon.model";
import type { CartSummary } from "@/types/product";

export type ActionResult<T = void> = {
  success: boolean;
  message?: string;
  data?: T;
};

export async function getCart(): Promise<CartSummary> {
  // Called while rendering pages, where cookies can't be written.
  return getCartSummary({ readOnly: true });
}

export async function addToCart(
  productId: string,
  quantity = 1
): Promise<ActionResult<CartSummary>> {
  try {
    await connectDB();
    const product = await Product.findOne({
      _id: productId,
      status: "active",
    });

    if (!product) {
      return { success: false, message: "Product not found." };
    }
    if (product.stock < 1) {
      return { success: false, message: "Product is out of stock." };
    }

    const cart = await getOrCreateCart();
    const existing = cart.items.find(
      (i) => String(i.product) === productId
    );

    const newQty = (existing?.quantity ?? 0) + quantity;
    if (newQty > product.stock) {
      return {
        success: false,
        message: `Only ${product.stock} items available.`,
      };
    }

    if (existing) {
      existing.quantity = newQty;
    } else {
      cart.items.push({ product: product._id, quantity, addedAt: new Date() });
    }

    await cart.save();
    revalidatePath("/cart");
    revalidatePath("/checkout");

    return { success: true, data: await getCartSummary() };
  } catch {
    return { success: false, message: "Failed to add to cart." };
  }
}

export async function updateCartQuantity(
  productId: string,
  quantity: number
): Promise<ActionResult<CartSummary>> {
  try {
    await connectDB();
    const cart = await getOrCreateCart();

    if (quantity <= 0) {
      cart.items = cart.items.filter(
        (i) => String(i.product) !== productId
      );
    } else {
      const item = cart.items.find((i) => String(i.product) === productId);
      if (!item) {
        return { success: false, message: "Item not in cart." };
      }

      const product = await Product.findById(productId);
      if (!product || quantity > product.stock) {
        return {
          success: false,
          message: `Only ${product?.stock ?? 0} items available.`,
        };
      }
      item.quantity = quantity;
    }

    await cart.save();
    revalidatePath("/cart");
    revalidatePath("/checkout");

    return { success: true, data: await getCartSummary() };
  } catch {
    return { success: false, message: "Failed to update cart." };
  }
}

export async function removeFromCart(
  productId: string
): Promise<ActionResult<CartSummary>> {
  return updateCartQuantity(productId, 0);
}

export async function applyCoupon(
  code: string
): Promise<ActionResult<CartSummary>> {
  try {
    await connectDB();
    const coupon = await Coupon.findOne({
      code: code.toUpperCase().trim(),
      isActive: true,
      $or: [
        { expiresAt: { $exists: false } },
        { expiresAt: { $gt: new Date() } },
      ],
    });

    if (!coupon) {
      return { success: false, message: "Invalid or expired coupon." };
    }

    const cart = await getOrCreateCart();
    cart.couponCode = coupon.code;
    await cart.save();

    revalidatePath("/cart");
    revalidatePath("/checkout");

    return {
      success: true,
      message: "Coupon applied.",
      data: await getCartSummary(),
    };
  } catch {
    return { success: false, message: "Failed to apply coupon." };
  }
}

export async function removeCoupon(): Promise<ActionResult<CartSummary>> {
  try {
    const cart = await getOrCreateCart();
    cart.couponCode = undefined;
    await cart.save();
    revalidatePath("/cart");
    return { success: true, data: await getCartSummary() };
  } catch {
    return { success: false, message: "Failed to remove coupon." };
  }
}
