"use server";

import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/db/mongodb";
import { requireAdmin } from "@/lib/admin/require-admin";
import User from "@/models/user.model";
import Order from "@/models/order.model";
import type { AdminActionResult } from "./products";

export async function toggleCustomerStatus(
  userId: string
): Promise<AdminActionResult> {
  await requireAdmin();

  try {
    await connectDB();
    const user = await User.findById(userId);
    if (!user || user.role !== "customer") {
      return { success: false, message: "Customer not found" };
    }

    user.isActive = !user.isActive;
    await user.save();

    revalidatePath("/admin/customers");
    return {
      success: true,
      message: user.isActive ? "Customer activated" : "Customer deactivated",
    };
  } catch {
    return { success: false, message: "Failed to update customer" };
  }
}

export async function getAdminCustomers(options: {
  page?: number;
  search?: string;
  limit?: number;
} = {}) {
  await requireAdmin();
  await connectDB();

  const page = options.page ?? 1;
  const limit = options.limit ?? 20;
  const skip = (page - 1) * limit;

  const query: Record<string, unknown> = { role: "customer" };
  if (options.search) {
    query.$or = [
      { name: { $regex: options.search, $options: "i" } },
      { email: { $regex: options.search, $options: "i" } },
    ];
  }

  const [customers, total] = await Promise.all([
    User.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .select("name email isActive createdAt lastLoginAt")
      .lean(),
    User.countDocuments(query),
  ]);

  const customerIds = customers.map((c) => c._id);
  const orderCounts = await Order.aggregate([
    { $match: { user: { $in: customerIds } } },
    { $group: { _id: "$user", count: { $sum: 1 }, totalSpent: { $sum: "$total" } } },
  ]);

  const orderMap = new Map(
    orderCounts.map((o) => [String(o._id), { count: o.count, totalSpent: o.totalSpent }])
  );

  return {
    customers: customers.map((c) => {
      const orders = orderMap.get(String(c._id));
      return {
        _id: String(c._id),
        name: c.name,
        email: c.email,
        isActive: c.isActive,
        orderCount: orders?.count ?? 0,
        totalSpent: orders?.totalSpent ?? 0,
        createdAt: c.createdAt.toISOString(),
        lastLoginAt: c.lastLoginAt?.toISOString(),
      };
    }),
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}
