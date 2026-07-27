import type { Metadata } from "next";
import Link from "next/link";
import { getAdminOrders } from "@/actions/admin/orders";
import { formatPrice, formatDate } from "@/lib/utils/format";
import { ORDER_STATUS_LABELS } from "@/lib/constants";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { OrderStatus } from "@/types";

export const metadata: Metadata = {
  title: "Orders",
};

interface OrdersPageProps {
  searchParams: Promise<{ page?: string; status?: string }>;
}

export default async function AdminOrdersPage({
  searchParams,
}: OrdersPageProps) {
  const params = await searchParams;
  const { orders } = await getAdminOrders({
    page: params.page ? parseInt(params.page, 10) : 1,
    status: params.status,
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-3xl font-light tracking-tight">
          Orders
        </h1>
        <p className="mt-2 text-muted-foreground">Manage and fulfill orders</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {["", "pending", "confirmed", "processing", "shipped", "delivered"].map(
          (status) => (
            <Link
              key={status || "all"}
              href={status ? `/admin/orders?status=${status}` : "/admin/orders"}
              className={`rounded-lg px-3 py-1.5 text-sm transition-colors ${
                params.status === status || (!params.status && !status)
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted hover:bg-muted/80"
              }`}
            >
              {status ? ORDER_STATUS_LABELS[status as OrderStatus] : "All"}
            </Link>
          )
        )}
      </div>

      <div className="rounded-xl border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Items</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Payment</TableHead>
              <TableHead>Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="py-12 text-center text-muted-foreground">
                  No orders found
                </TableCell>
              </TableRow>
            ) : (
              orders.map((order) => (
                <TableRow key={order._id}>
                  <TableCell>
                    <Link
                      href={`/admin/orders/${order.orderNumber}`}
                      className="font-medium hover:text-primary"
                    >
                      {order.orderNumber}
                    </Link>
                  </TableCell>
                  <TableCell>
                    <p>{order.customer?.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {order.customer?.email}
                    </p>
                  </TableCell>
                  <TableCell>{order.itemCount}</TableCell>
                  <TableCell>{formatPrice(order.total)}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">
                      {ORDER_STATUS_LABELS[order.status as OrderStatus]}
                    </Badge>
                  </TableCell>
                  <TableCell className="capitalize">{order.paymentStatus}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatDate(order.createdAt)}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
