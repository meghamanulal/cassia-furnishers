"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { connectDB } from "@/lib/db/mongodb";
import { requireAdmin } from "@/lib/admin/require-admin";
import { orderStatusSchema } from "@/lib/validations/admin";
import Order from "@/models/order.model";
import type { OrderStatus } from "@/types";
import type { AdminActionResult } from "./products";

export async function updateOrderStatus(
  orderNumber: string,
  formData: FormData
): Promise<AdminActionResult> {
  await requireAdmin();

  const parsed = orderStatusSchema.safeParse({
    status: formData.get("status"),
    trackingNumber: formData.get("trackingNumber"),
    note: formData.get("note"),
  });

  if (!parsed.success) {
    return { success: false, message: "Invalid status data" };
  }

  try {
    await connectDB();
    const order = await Order.findOne({ orderNumber });
    if (!order) return { success: false, message: "Order not found" };

    const updates: Record<string, unknown> = {
      status: parsed.data.status,
      $push: {
        statusHistory: {
          status: parsed.data.status,
          timestamp: new Date(),
          note: parsed.data.note,
        },
      },
    };

    if (parsed.data.trackingNumber) {
      updates.trackingNumber = parsed.data.trackingNumber;
    }

    await Order.findByIdAndUpdate(order._id, updates);

    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${orderNumber}`);
    revalidateTag("admin-dashboard", "max");
    return { success: true, message: "Order status updated" };
  } catch {
    return { success: false, message: "Failed to update order" };
  }
}

export async function getAdminOrders(options: {
  page?: number;
  status?: string;
  limit?: number;
} = {}) {
  await requireAdmin();
  await connectDB();

  const page = options.page ?? 1;
  const limit = options.limit ?? 20;
  const skip = (page - 1) * limit;

  const query: Record<string, unknown> = {};
  if (options.status) query.status = options.status;

  const [orders, total] = await Promise.all([
    Order.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("user", "name email")
      .lean(),
    Order.countDocuments(query),
  ]);

  return {
    orders: orders.map((o) => ({
      _id: String(o._id),
      orderNumber: o.orderNumber,
      total: o.total,
      status: o.status,
      paymentStatus: o.paymentStatus,
      itemCount: o.items.reduce((s, i) => s + i.quantity, 0),
      createdAt: o.createdAt.toISOString(),
      customer: o.user as { name?: string; email?: string } | null,
    })),
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}

export async function getAdminOrder(orderNumber: string) {
  await requireAdmin();
  await connectDB();

  const order = await Order.findOne({ orderNumber })
    .populate("user", "name email phone")
    .lean();

  if (!order) return null;

  return {
    _id: String(order._id),
    orderNumber: order.orderNumber,
    items: order.items,
    shippingAddress: order.shippingAddress,
    billingAddress: order.billingAddress,
    subtotal: order.subtotal,
    discount: order.discount,
    shippingCost: order.shippingCost,
    tax: order.tax,
    total: order.total,
    couponCode: order.couponCode,
    status: order.status as OrderStatus,
    paymentStatus: order.paymentStatus,
    paymentMethod: order.paymentMethod,
    trackingNumber: order.trackingNumber,
    notes: order.notes,
    statusHistory: order.statusHistory,
    createdAt: order.createdAt.toISOString(),
    customer: order.user as {
      name?: string;
      email?: string;
      phone?: string;
    } | null,
  };
}
