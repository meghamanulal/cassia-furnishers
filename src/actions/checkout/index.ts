"use server";

import { redirect } from "next/navigation";
import { revalidatePath, revalidateTag } from "next/cache";
import { connectDB } from "@/lib/db/mongodb";
import { auth } from "@/lib/auth";
import { getCartSummary, getOrCreateCart } from "@/lib/cart";
import { generateOrderNumber } from "@/lib/utils/format";
import {
  createRazorpayOrder,
  verifyRazorpaySignature,
  getRazorpayKeyId,
} from "@/lib/razorpay";
import { isRazorpayConfigured } from "@/config/env";
import { checkoutSchema } from "@/lib/validations/checkout";
import Order from "@/models/order.model";
import Product from "@/models/product.model";
import Cart from "@/models/cart.model";
import Coupon from "@/models/coupon.model";
import Address from "@/models/address.model";

export type CheckoutResult = {
  success: boolean;
  message?: string;
  orderId?: string;
  orderNumber?: string;
  razorpayOrderId?: string;
  razorpayKeyId?: string;
  amount?: number;
};

export async function createCheckoutOrder(
  formData: FormData
): Promise<CheckoutResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, message: "Please sign in to checkout." };
  }

  const raw = {
    shippingAddress: {
      fullName: formData.get("fullName"),
      phone: formData.get("phone"),
      addressLine1: formData.get("addressLine1"),
      addressLine2: formData.get("addressLine2"),
      city: formData.get("city"),
      state: formData.get("state"),
      postalCode: formData.get("postalCode"),
      country: formData.get("country") || "India",
    },
    sameAsShipping: formData.get("sameAsShipping") === "true",
    notes: formData.get("notes"),
  };

  const billingRaw = raw.sameAsShipping
    ? raw.shippingAddress
    : {
        fullName: formData.get("billingFullName"),
        phone: formData.get("billingPhone"),
        addressLine1: formData.get("billingAddressLine1"),
        addressLine2: formData.get("billingAddressLine2"),
        city: formData.get("billingCity"),
        state: formData.get("billingState"),
        postalCode: formData.get("billingPostalCode"),
        country: formData.get("billingCountry") || "India",
      };

  const parsed = checkoutSchema.safeParse({
    ...raw,
    billingAddress: billingRaw,
  });

  if (!parsed.success) {
    return { success: false, message: "Please fill in all required fields." };
  }

  try {
    await connectDB();
    const cartSummary = await getCartSummary();

    if (cartSummary.items.length === 0) {
      return { success: false, message: "Your cart is empty." };
    }

    for (const item of cartSummary.items) {
      const product = await Product.findById(item.productId);
      if (!product || product.stock < item.quantity) {
        return {
          success: false,
          message: `${item.name} is no longer available in the requested quantity.`,
        };
      }
    }

    const orderNumber = generateOrderNumber();
    const shippingCost = cartSummary.subtotal >= 5000 ? 0 : 199;
    const tax = Math.round(cartSummary.subtotal * 0.18);
    const total =
      cartSummary.subtotal -
      cartSummary.couponDiscount +
      shippingCost +
      tax;

    const orderItems = cartSummary.items.map((item) => ({
      product: item.productId,
      name: item.name,
      slug: item.slug,
      image: item.image,
      price: item.price,
      quantity: item.quantity,
    }));

    const order = await Order.create({
      orderNumber,
      user: session.user.id,
      items: orderItems,
      shippingAddress: parsed.data.shippingAddress,
      billingAddress: parsed.data.billingAddress ?? parsed.data.shippingAddress,
      subtotal: cartSummary.subtotal,
      discount: cartSummary.couponDiscount,
      shippingCost,
      tax,
      total,
      couponCode: cartSummary.couponCode,
      couponDiscount: cartSummary.couponDiscount,
      status: "pending",
      paymentStatus: "pending",
      paymentMethod: "razorpay",
      notes: parsed.data.notes,
      statusHistory: [{ status: "pending", timestamp: new Date() }],
    });

    await Address.findOneAndUpdate(
      {
        user: session.user.id,
        postalCode: parsed.data.shippingAddress.postalCode,
        addressLine1: parsed.data.shippingAddress.addressLine1,
      },
      {
        user: session.user.id,
        type: "both",
        ...parsed.data.shippingAddress,
        isDefault: true,
      },
      { upsert: true, new: true }
    );

    if (!isRazorpayConfigured()) {
      await Order.findByIdAndUpdate(order._id, {
        paymentStatus: "paid",
        status: "confirmed",
        $push: {
          statusHistory: { status: "confirmed", timestamp: new Date(), note: "Dev mode — Razorpay not configured" },
        },
      });

      for (const item of cartSummary.items) {
        await Product.findByIdAndUpdate(item.productId, {
          $inc: { stock: -item.quantity },
        });
      }

      if (cartSummary.couponCode) {
        await Coupon.findOneAndUpdate(
          { code: cartSummary.couponCode },
          { $inc: { usedCount: 1 } }
        );
      }

      const cart = await getOrCreateCart();
      cart.items = [];
      cart.couponCode = undefined;
      await cart.save();

      revalidatePath("/cart");
      redirect(`/checkout/confirmation/${orderNumber}`);
    }

    const razorpayOrder = await createRazorpayOrder({
      amount: total,
      orderNumber,
      notes: { orderId: String(order._id) },
    });

    await Order.findByIdAndUpdate(order._id, {
      razorpayOrderId: razorpayOrder.id,
    });

    return {
      success: true,
      orderId: String(order._id),
      orderNumber,
      razorpayOrderId: razorpayOrder.id,
      razorpayKeyId: getRazorpayKeyId(),
      amount: total,
    };
  } catch (error) {
    console.error("Checkout error:", error);
    return { success: false, message: "Checkout failed. Please try again." };
  }
}

export async function verifyPayment(params: {
  orderNumber: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}): Promise<{ success: boolean; message?: string }> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, message: "Unauthorized" };
  }

  const valid = verifyRazorpaySignature(
    params.razorpayOrderId,
    params.razorpayPaymentId,
    params.razorpaySignature
  );

  if (!valid) {
    return { success: false, message: "Payment verification failed." };
  }

  try {
    await connectDB();
    const order = await Order.findOne({
      orderNumber: params.orderNumber,
      user: session.user.id,
    });

    if (!order) {
      return { success: false, message: "Order not found." };
    }

    if (order.paymentStatus === "paid") {
      return { success: true };
    }

    await Order.findByIdAndUpdate(order._id, {
      paymentStatus: "paid",
      status: "confirmed",
      razorpayPaymentId: params.razorpayPaymentId,
      $push: {
        statusHistory: {
          status: "confirmed",
          timestamp: new Date(),
          note: "Payment received",
        },
      },
    });

    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.quantity },
      });
    }

    if (order.couponCode) {
      await Coupon.findOneAndUpdate(
        { code: order.couponCode },
        { $inc: { usedCount: 1 } }
      );
    }

    const cart = await Cart.findOne({ user: session.user.id });
    if (cart) {
      cart.items = [];
      cart.couponCode = undefined;
      await cart.save();
    }

    revalidatePath("/cart");
    revalidatePath("/account/orders");
    revalidateTag("admin-dashboard", "max");

    return { success: true };
  } catch {
    return { success: false, message: "Failed to process payment." };
  }
}
