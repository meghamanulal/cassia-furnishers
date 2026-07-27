import type { Metadata } from "next";
import {
  getRevenueChart,
  getOrdersByStatus,
  getTopProducts,
  getCategoryStats,
  getCustomerGrowth,
} from "@/lib/admin/analytics";
import { RevenueChart } from "@/components/admin/revenue-chart";
import { StatusChart } from "@/components/admin/status-chart";
import { CategoryChart } from "@/components/admin/category-chart";
import { CustomerGrowthChart } from "@/components/admin/customer-growth-chart";
import { formatPrice } from "@/lib/utils/format";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export const metadata: Metadata = {
  title: "Analytics",
};

export default async function AdminAnalyticsPage() {
  const [revenue, orderStatus, topProducts, categories, customerGrowth] =
    await Promise.all([
      getRevenueChart(30),
      getOrdersByStatus(),
      getTopProducts(10),
      getCategoryStats(),
      getCustomerGrowth(30),
    ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-3xl font-light tracking-tight">
          Analytics
        </h1>
        <p className="mt-2 text-muted-foreground">
          Store performance insights
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Revenue (30 days)</CardTitle>
          </CardHeader>
          <CardContent>
            <RevenueChart data={revenue} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Orders by Status</CardTitle>
          </CardHeader>
          <CardContent>
            <StatusChart data={orderStatus} />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Category Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <CategoryChart data={categories} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>New Customers (30 days)</CardTitle>
          </CardHeader>
          <CardContent>
            <CustomerGrowthChart data={customerGrowth} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Top Products by Views</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>Views</TableHead>
                <TableHead>Price</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {topProducts.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3} className="py-8 text-center text-muted-foreground">
                    No product views yet
                  </TableCell>
                </TableRow>
              ) : (
                topProducts.map((p) => (
                  <TableRow key={p.slug}>
                    <TableCell className="font-medium">{p.name}</TableCell>
                    <TableCell>{p.views}</TableCell>
                    <TableCell>{formatPrice(p.price)}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
