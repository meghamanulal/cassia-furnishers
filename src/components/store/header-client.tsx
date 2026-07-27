"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, useScroll, useMotionValueEvent } from "framer-motion";
import {
  Search,
  ShoppingBag,
  User,
  Menu,
  Heart,
  ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ShopDropdown } from "./shop-dropdown";
import { NavLink } from "./nav-link";
import { SearchOverlay } from "./search-overlay";
import { AnimatedCartBadge } from "./animated-cart-badge";
import type { CategoryTreeItem } from "@/types/product";
import type { UserRole } from "@/types";
import { cn } from "@/lib/utils";

interface HeaderClientProps {
  siteName: string;
  categories: CategoryTreeItem[];
  cartCount: number;
  user: { name: string; email: string; role: UserRole } | null;
}

export function HeaderClient({
  siteName,
  categories,
  cartCount,
  user,
}: HeaderClientProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (y) => {
    setScrolled(y > 20);
  });

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <>
      <motion.header
        initial={{ y: -24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className={cn(
          "sticky top-0 z-50 transition-all duration-500",
          scrolled
            ? "border-b border-border/60 bg-background/90 shadow-sm backdrop-blur-xl"
            : "border-b border-transparent bg-background/70 backdrop-blur-md"
        )}
      >
        <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between gap-6 px-6">
          <Link
            href="/"
            className="group shrink-0"
          >
            <span className="block font-heading text-xl font-light tracking-[0.2em] uppercase transition-colors group-hover:text-primary md:text-2xl">
              {siteName}
            </span>
          </Link>

          <nav className="hidden items-center gap-10 lg:flex">
            <ShopDropdown categories={categories} />
            <NavLink href="/about">About</NavLink>
            <NavLink href="/contact">Contact Us</NavLink>
          </nav>

          <div className="flex items-center gap-0.5">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSearchOpen(true)}
              aria-label="Search"
              className="rounded-full"
            >
              <Search className="size-[1.125rem]" />
            </Button>

            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={<Button variant="ghost" size="icon" className="rounded-full" />}
                  aria-label="Account"
                >
                  <User className="size-[1.125rem]" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-52">
                  <div className="px-2 py-2">
                    <p className="text-sm font-medium">{user.name}</p>
                    <p className="text-xs text-muted-foreground">{user.email}</p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem render={<Link href="/account" />}>
                    My Account
                  </DropdownMenuItem>
                  <DropdownMenuItem render={<Link href="/account/orders" />}>
                    Orders
                  </DropdownMenuItem>
                  <DropdownMenuItem render={<Link href="/account/wishlist" />}>
                    Wishlist
                  </DropdownMenuItem>
                  {user.role === "admin" && (
                    <DropdownMenuItem render={<Link href="/admin" />}>
                      Admin
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button
                render={<Link href="/login" />}
                variant="ghost"
                size="icon"
                nativeButton={false}
                aria-label="Sign in"
                className="rounded-full"
              >
                <User className="size-[1.125rem]" />
              </Button>
            )}

            {user && (
              <Button
                render={<Link href="/account/wishlist" />}
                variant="ghost"
                size="icon"
                nativeButton={false}
                aria-label="Wishlist"
                className="rounded-full"
              >
                <Heart className="size-[1.125rem]" />
              </Button>
            )}

            <Button
              render={<Link href="/cart" />}
              variant="ghost"
              size="icon"
              nativeButton={false}
              className="relative rounded-full"
              aria-label="Cart"
            >
              <ShoppingBag className="size-[1.125rem]" />
              <AnimatedCartBadge count={cartCount} />
            </Button>

            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger
                render={
                  <Button variant="ghost" size="icon" className="rounded-full lg:hidden" />
                }
                aria-label="Menu"
              >
                <Menu className="size-[1.125rem]" />
              </SheetTrigger>
              <SheetContent side="right" className="w-full max-w-sm">
                <SheetHeader>
                  <SheetTitle className="font-heading text-left text-xl font-light tracking-[0.15em] uppercase">
                    Menu
                  </SheetTitle>
                </SheetHeader>
                <nav className="mt-8 flex flex-col gap-1">
                  <button
                    type="button"
                    onClick={() => setShopOpen((v) => !v)}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-3 text-left text-lg font-medium transition-colors hover:bg-muted"
                  >
                    Shop
                    <ChevronDown
                      className={cn(
                        "size-4 transition-transform",
                        shopOpen && "rotate-180"
                      )}
                    />
                  </button>
                  {shopOpen && (
                    <div className="pl-3">
                      <Link
                        href="/shop"
                        onClick={() => setMobileOpen(false)}
                        className="block rounded-lg px-3 py-2.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                      >
                        All Products
                      </Link>
                      {categories.map((parent) => (
                        <Link
                          key={parent._id}
                          href={`/shop/${parent.slug}`}
                          onClick={() => setMobileOpen(false)}
                          className="block rounded-lg px-3 py-2.5 font-medium transition-colors hover:bg-muted hover:text-foreground"
                        >
                          {parent.name}
                        </Link>
                      ))}
                    </div>
                  )}
                  <Link
                    href="/about"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg px-3 py-3 text-lg font-medium transition-colors hover:bg-muted"
                  >
                    About
                  </Link>
                  <Link
                    href="/contact"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg px-3 py-3 text-lg font-medium transition-colors hover:bg-muted"
                  >
                    Contact Us
                  </Link>
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </motion.header>

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
