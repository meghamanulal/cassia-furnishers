import "server-only";

import { unstable_cache } from "next/cache";
import { connectDB } from "@/lib/db/mongodb";
import Order from "@/models/order.model";
import Product from "@/models/product.model";
import User from "@/models/user.model";
import Category from "@/models/category.model";
import ContactInquiry from "@/models/contact-inquiry.model";
import { maintainClosedInquiries } from "@/lib/inquiries/expiry";

function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function daysAgo(days: number) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d;
}

function startOfMonth() {
  const d = new Date();
  d.setDate(1);
  d.setHours(0, 0, 0, 0);
  return d;
}

type RevenuePoint = { date: string; revenue: number; orders: number };

async function fetchRevenueChart(days: number): Promise<RevenuePoint[]> {
  const startDate = daysAgo(days);

  const data = await Order.aggregate([
    {
      $match: {
        paymentStatus: "paid",
        createdAt: { $gte: startDate },
      },
    },
    {
      $group: {
        _id: {
          $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
        },
        revenue: { $sum: "$total" },
        orders: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  return data.map((d) => ({
    date: d._id as string,
    revenue: d.revenue as number,
    orders: d.orders as number,
  }));
}

async function fetchAdminDashboardPayload(chartDays: number) {
  await connectDB();
  await maintainClosedInquiries();

  const today = startOfToday();
  const weekStart = daysAgo(7);
  const monthStart = startOfMonth();
  const chartStart = daysAgo(chartDays);

  const [
    orderFacet,
    productFacet,
    inquiryFacet,
    totalUsers,
    totalCategories,
    lowStockProducts,
    recentOrders,
    revenueChart,
  ] = await Promise.all([
    Order.aggregate([
      {
        $facet: {
          revenueToday: [
            {
              $match: {
                paymentStatus: "paid",
                createdAt: { $gte: today },
              },
            },
            { $group: { _id: null, total: { $sum: "$total" } } },
          ],
          revenueWeek: [
            {
              $match: {
                paymentStatus: "paid",
                createdAt: { $gte: weekStart },
              },
            },
            { $group: { _id: null, total: { $sum: "$total" } } },
          ],
          revenueMonth: [
            {
              $match: {
                paymentStatus: "paid",
                createdAt: { $gte: monthStart },
              },
            },
            { $group: { _id: null, total: { $sum: "$total" } } },
          ],
          pendingOrders: [
            {
              $match: {
                status: { $in: ["pending", "confirmed", "processing"] },
              },
            },
            { $count: "count" },
          ],
          totalOrders: [{ $count: "count" }],
        },
      },
    ]),
    Product.aggregate([
      {
        $facet: {
          total: [{ $count: "count" }],
          active: [
            { $match: { status: "active" } },
            { $count: "count" },
          ],
        },
      },
    ]),
    ContactInquiry.aggregate([
      {
        $facet: {
          total: [{ $count: "count" }],
          new: [
            { $match: { status: "new" } },
            { $count: "count" },
          ],
          contacted: [
            { $match: { status: "contacted" } },
            { $count: "count" },
          ],
        },
      },
    ]),
    User.countDocuments({ role: "customer" }),
    Category.countDocuments(),
    Product.find({
      status: "active",
      $expr: { $lte: ["$stock", "$lowStockThreshold"] },
    })
      .select("name slug stock")
      .limit(5)
      .lean(),
    Order.find()
      .select("orderNumber total status paymentStatus createdAt user")
      .sort({ createdAt: -1 })
      .limit(5)
      .populate("user", "name email")
      .lean(),
    Order.aggregate([
      {
        $match: {
          paymentStatus: "paid",
          createdAt: { $gte: chartStart },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
          },
          revenue: { $sum: "$total" },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
  ]);

  const orders = orderFacet[0] ?? {};
  const products = productFacet[0] ?? {};
  const inquiries = inquiryFacet[0] ?? {};

  const stats = {
    totalUsers,
    totalProducts: products.total?.[0]?.count ?? 0,
    totalCategories,
    totalOrders: orders.totalOrders?.[0]?.count ?? 0,
    activeProducts: products.active?.[0]?.count ?? 0,
    revenueToday: orders.revenueToday?.[0]?.total ?? 0,
    revenueWeek: orders.revenueWeek?.[0]?.total ?? 0,
    revenueMonth: orders.revenueMonth?.[0]?.total ?? 0,
    pendingOrders: orders.pendingOrders?.[0]?.count ?? 0,
    totalInquiries: inquiries.total?.[0]?.count ?? 0,
    newInquiries: inquiries.new?.[0]?.count ?? 0,
    contactedInquiries: inquiries.contacted?.[0]?.count ?? 0,
    lowStockProducts: lowStockProducts.map((p) => ({
      _id: String(p._id),
      name: p.name,
      slug: p.slug,
      stock: p.stock,
    })),
    recentOrders: recentOrders.map((o) => ({
      _id: String(o._id),
      orderNumber: o.orderNumber,
      total: o.total,
      status: o.status,
      paymentStatus: o.paymentStatus,
      createdAt: o.createdAt.toISOString(),
      customer: o.user as { name?: string; email?: string } | null,
    })),
  };

  const revenueData: RevenuePoint[] = revenueChart.map((d) => ({
    date: d._id as string,
    revenue: d.revenue as number,
    orders: d.orders as number,
  }));

  return { stats, revenueData };
}

const getCachedAdminDashboard = unstable_cache(
  fetchAdminDashboardPayload,
  ["admin-dashboard"],
  { revalidate: 60, tags: ["admin-dashboard"] }
);

/** Cached dashboard stats + revenue chart in one DB round-trip. */
export async function getAdminDashboardData(chartDays = 14) {
  return getCachedAdminDashboard(chartDays);
}

const getCachedRevenueChart = unstable_cache(
  async (days: number) => {
    await connectDB();
    return fetchRevenueChart(days);
  },
  ["admin-revenue-chart"],
  { revalidate: 60, tags: ["admin-dashboard"] }
);

export async function getDashboardStats() {
  const { stats } = await getAdminDashboardData(14);
  return stats;
}

export async function getRevenueChart(days = 30) {
  await connectDB();
  return getCachedRevenueChart(days);
}

export async function getOrdersByStatus() {
  await connectDB();
  const data = await Order.aggregate([
    { $group: { _id: "$status", count: { $sum: 1 } } },
    { $sort: { count: -1 } },
  ]);
  return data.map((d) => ({ status: d._id, count: d.count }));
}

export async function getTopProducts(limit = 10) {
  await connectDB();
  const products = await Product.find({ status: "active" })
    .sort({ viewCount: -1 })
    .limit(limit)
    .select("name slug viewCount price")
    .lean();

  return products.map((p) => ({
    name: p.name,
    slug: p.slug,
    views: p.viewCount,
    price: p.price,
  }));
}

export async function getCategoryStats() {
  await connectDB();
  const categories = await Category.find({ isActive: true })
    .sort({ productCount: -1 })
    .limit(10)
    .select("name productCount")
    .lean();

  return categories.map((c) => ({
    name: c.name,
    products: c.productCount,
  }));
}

export async function getCustomerGrowth(days = 30) {
  await connectDB();
  const startDate = daysAgo(days);

  const data = await User.aggregate([
    {
      $match: {
        role: "customer",
        createdAt: { $gte: startDate },
      },
    },
    {
      $group: {
        _id: {
          $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
        },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  return data.map((d) => ({ date: d._id, customers: d.count }));
}
