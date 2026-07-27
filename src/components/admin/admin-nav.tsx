"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const links = [
  { href: "/admin/dashboard", label: "Dashboard", exact: true },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/products/bulk-upload", label: "Bulk Upload" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/inquiries", label: "Inquiries" },
  { href: "/admin/customers", label: "Customers" },
  { href: "/admin/analytics", label: "Analytics" },
  { href: "/admin/settings", label: "Site Settings" },
];

export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav className="flex-1 space-y-0.5 px-3">
      {links.map((link) => {
        let isActive = false;
        if (link.href === "/admin/products") {
          isActive =
            pathname === "/admin/products" ||
            (pathname.startsWith("/admin/products/") &&
              !pathname.startsWith("/admin/products/bulk-upload"));
        } else if (link.exact) {
          isActive = pathname === link.href;
        } else {
          isActive =
            pathname === link.href || pathname.startsWith(`${link.href}/`);
        }

        return (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              "block rounded-lg px-3 py-2 text-sm transition-colors",
              isActive
                ? "bg-primary text-primary-foreground"
                : "hover:bg-muted"
            )}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
