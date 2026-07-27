import type { Metadata } from "next";
import dynamic from "next/dynamic";
import Link from "next/link";
import { getAdminDashboardData } from "@/lib/admin/analytics";
import { isDbConfigured } from "@/config/env";
import { formatPrice, formatDate } from "@/lib/utils/format";
import { ORDER_STATUS_LABELS } from "@/lib/constants";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { OrderStatus } from "@/types";
import { ShoppingCart, IndianRupee, AlertTriangle, Upload, Mail } from "lucide-react";
import { adminMetadata } from "@/lib/seo/admin-metadata";

const RevenueChart = dynamic(
  () =>
    import("@/components/admin/revenue-chart").then((m) => m.RevenueChart),
  {
    loading: () => <Skeleton className="h-[280px] w-full rounded-lg" />,
  }
);

export const metadata: Metadata = adminMetadata(
  "Admin Dashboard",
  "/admin/dashboard"
);

export default async function AdminDashboardPage() {
  if (!isDbConfigured()) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-muted-foreground">
          Connect MongoDB to see the dashboard.
        </CardContent>
      </Card>
    );
  }

  const { stats, revenueData } = await getAdminDashboardData(14).catch((err) => {
    console.error("Dashboard stats error:", err);
    return { stats: null, revenueData: [] };
  });

  if (!stats) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-muted-foreground">
          Could not load dashboard data. Check MongoDB connection and refresh.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-3xl font-light tracking-tight">
          Dashboard
        </h1>
        <p className="mt-2 text-muted-foreground">
          Overview of your store performance
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Revenue Today", value: formatPrice(stats.revenueToday), icon: IndianRupee },
          { label: "Revenue (7d)", value: formatPrice(stats.revenueWeek), icon: IndianRupee },
          { label: "Revenue (Month)", value: formatPrice(stats.revenueMonth), icon: IndianRupee },
          { label: "Pending Orders", value: String(stats.pendingOrders), icon: ShoppingCart },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardDescription>{stat.label}</CardDescription>
              <stat.icon className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <p className="font-heading text-3xl font-light tabular-nums">
                {stat.value}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {[
          { label: "Total Inquiries", value: String(stats.totalInquiries), href: "/admin/inquiries" },
          { label: "New Inquiries", value: String(stats.newInquiries), href: "/admin/inquiries?status=new" },
          { label: "Contacted", value: String(stats.contactedInquiries), href: "/admin/inquiries?status=contacted" },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardDescription>{stat.label}</CardDescription>
              <Mail className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <p className="font-heading text-3xl font-light tabular-nums">
                {stat.value}
              </p>
              <Link href={stat.href} className="text-xs text-muted-foreground hover:text-foreground">
                View inquiries →
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Products", value: stats.totalProducts, sub: `${stats.activeProducts} active`, href: "/admin/products" },
          { label: "Orders", value: stats.totalOrders, sub: "all time", href: "/admin/orders" },
          { label: "Customers", value: stats.totalUsers, sub: "registered", href: "/admin/customers" },
          { label: "Categories", value: stats.totalCategories, sub: "collections", href: "/admin/categories" },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardHeader className="pb-2">
              <CardDescription>{stat.label}</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="font-heading text-3xl font-light tabular-nums">
                {stat.value}
              </p>
              <Link href={stat.href} className="text-xs text-muted-foreground hover:text-foreground">
                {stat.sub} →
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Revenue (14 days)</CardTitle>
          </CardHeader>
          <CardContent>
            <RevenueChart data={revenueData} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Orders</CardTitle>
            <Button render={<Link href="/admin/orders" />} variant="ghost" size="sm" nativeButton={false}>
              View all
            </Button>
          </CardHeader>
          <CardContent>
            {stats.recentOrders.length === 0 ? (
              <p className="text-sm text-muted-foreground">No orders yet</p>
            ) : (
              <ul className="space-y-3">
                {stats.recentOrders.map((order) => (
                  <li key={order._id} className="flex items-center justify-between">
                    <div>
                      <Link
                        href={`/admin/orders/${order.orderNumber}`}
                        className="text-sm font-medium hover:text-primary"
                      >
                        {order.orderNumber}
                      </Link>
                      <p className="text-xs text-muted-foreground">
                        {order.customer?.name ?? "Guest"} · {formatDate(order.createdAt)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">{formatPrice(order.total)}</p>
                      <Badge variant="secondary" className="text-xs">
                        {ORDER_STATUS_LABELS[order.status as OrderStatus]}
                      </Badge>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      {stats.lowStockProducts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="size-5 text-amber-500" />
              Low Stock Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {stats.lowStockProducts.map((p) => (
                <li key={p._id} className="flex justify-between text-sm">
                  <Link href={`/admin/products/${p._id}`} className="hover:text-primary">
                    {p.name}
                  </Link>
                  <span className="text-amber-600">{p.stock} left</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      <div className="flex flex-wrap gap-3">
        <Button render={<Link href="/admin/products/new" />} nativeButton={false}>
          Add Product
        </Button>
        <Button render={<Link href="/admin/products/bulk-upload" />} variant="outline" nativeButton={false}>
          <Upload className="size-4" />
          Bulk Upload
        </Button>
        <Button render={<Link href="/admin/categories" />} variant="outline" nativeButton={false}>
          Manage Categories
        </Button>
        <Button render={<Link href="/" />} variant="outline" nativeButton={false}>
          View Store
        </Button>
      </div>
    </div>
  );
}
