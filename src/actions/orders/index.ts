"use server";

import { connectDB } from "@/lib/db/mongodb";
import { auth } from "@/lib/auth";
import Order from "@/models/order.model";
import type { OrderStatus, PaymentStatus } from "@/types";

export interface OrderListItem {
  _id: string;
  orderNumber: string;
  total: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  itemCount: number;
  createdAt: string;
}

export async function getUserOrders(): Promise<OrderListItem[]> {
  const session = await auth();
  if (!session?.user?.id) return [];

  await connectDB();
  const orders = await Order.find({ user: session.user.id })
    .sort({ createdAt: -1 })
    .lean();

  return orders.map((o) => ({
    _id: String(o._id),
    orderNumber: o.orderNumber,
    total: o.total,
    status: o.status,
    paymentStatus: o.paymentStatus,
    itemCount: o.items.reduce((sum, i) => sum + i.quantity, 0),
    createdAt: o.createdAt.toISOString(),
  }));
}

export async function getOrderByNumber(orderNumber: string) {
  const session = await auth();
  if (!session?.user?.id) return null;

  await connectDB();
  const order = await Order.findOne({
    orderNumber,
    user: session.user.id,
  }).lean();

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
    status: order.status,
    paymentStatus: order.paymentStatus,
    trackingNumber: order.trackingNumber,
    statusHistory: order.statusHistory,
    createdAt: order.createdAt.toISOString(),
  };
}
