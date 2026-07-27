import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { getUserOrders } from "@/actions/orders";
import { getWishlistProducts } from "@/actions/wishlist";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Package, Heart, MapPin, Settings } from "lucide-react";

import { createPrivatePageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = createPrivatePageMetadata({
  title: "My Account",
  path: "/account",
});

const quickLinks = [
  { href: "/account/orders", label: "Orders", icon: Package },
  { href: "/account/wishlist", label: "Wishlist", icon: Heart },
  { href: "/account/addresses", label: "Addresses", icon: MapPin },
  { href: "/account/settings", label: "Settings", icon: Settings },
];

export default async function AccountPage() {
  const session = await auth();
  const user = session!.user;
  const [orders, wishlist] = await Promise.all([
    getUserOrders(),
    getWishlistProducts(),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-3xl font-light tracking-tight">
          Hello, {user.name?.split(" ")[0]}
        </h1>
        <p className="mt-2 text-muted-foreground">{user.email}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {quickLinks.map((link) => (
          <Link key={link.href} href={link.href}>
            <Card className="transition-colors hover:bg-muted/50">
              <CardContent className="flex items-center gap-3 pt-6">
                <link.icon className="size-5 text-muted-foreground" />
                <span className="font-medium">{link.label}</span>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent Orders</CardTitle>
            <CardDescription>{orders.length} total orders</CardDescription>
          </CardHeader>
          <CardContent>
            {orders.length === 0 ? (
              <p className="text-sm text-muted-foreground">No orders yet.</p>
            ) : (
              <ul className="space-y-2 text-sm">
                {orders.slice(0, 3).map((order) => (
                  <li key={order._id}>
                    <Link
                      href={`/account/orders/${order.orderNumber}`}
                      className="hover:text-primary"
                    >
                      {order.orderNumber}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Wishlist</CardTitle>
            <CardDescription>{wishlist.length} saved items</CardDescription>
          </CardHeader>
          <CardContent>
            {wishlist.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No saved items yet.
              </p>
            ) : (
              <ul className="space-y-2 text-sm">
                {wishlist.slice(0, 3).map((p) => (
                  <li key={p._id}>
                    <Link
                      href={`/product/${p.slug}`}
                      className="hover:text-primary"
                    >
                      {p.name}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
