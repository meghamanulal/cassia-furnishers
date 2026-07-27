"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, ArrowRight } from "lucide-react";
import type { CategoryTreeItem } from "@/types/product";
import { cn } from "@/lib/utils";

interface ShopDropdownProps {
  categories: CategoryTreeItem[];
}

export function ShopDropdown({ categories }: ShopDropdownProps) {
  const [open, setOpen] = useState(false);
  const [expandedParent, setExpandedParent] = useState<string | null>(null);
  const featuredParent = categories[0];

  return (
    <div
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => {
        setOpen(false);
        setExpandedParent(null);
      }}
    >
      <button
        type="button"
        className={cn(
          "group relative flex items-center gap-1.5 py-1 text-[0.8125rem] font-medium tracking-[0.12em] uppercase outline-none transition-colors",
          open ? "text-foreground" : "text-muted-foreground hover:text-foreground"
        )}
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="true"
      >
        Shop
        <ChevronDown
          className={cn(
            "size-3.5 transition-transform duration-300",
            open && "rotate-180"
          )}
        />
        <motion.span
          className="absolute -bottom-0.5 left-0 h-px bg-foreground"
          initial={false}
          animate={{ width: open ? "100%" : "0%" }}
          transition={{ duration: 0.3 }}
        />
      </button>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 top-[4.5rem] z-40 bg-foreground/5 backdrop-blur-[2px]"
            />
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="absolute top-full left-0 z-50 mt-4 w-[min(92vw,920px)] overflow-hidden rounded-2xl border bg-card/95 shadow-2xl backdrop-blur-xl premium-shadow-lg"
            >
              <div className="grid md:grid-cols-[1fr_280px]">
                <div className="p-8">
                  <div className="mb-6 flex items-center justify-between">
                    <div>
                      <p className="text-[0.65rem] font-medium tracking-[0.25em] text-muted-foreground uppercase">
                        Browse
                      </p>
                      <h3 className="mt-1 font-heading text-2xl font-light">
                        Shop by Category
                      </h3>
                    </div>
                    <Link
                      href="/shop"
                      onClick={() => setOpen(false)}
                      className="group flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      All products
                      <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                    </Link>
                  </div>

                  <div className="grid gap-2 sm:grid-cols-2">
                    {categories.map((parent) => (
                      <div
                        key={parent._id}
                        className="rounded-xl border border-border/60 p-3"
                        onMouseEnter={() => setExpandedParent(parent._id)}
                      >
                        <Link
                          href={`/shop/${parent.slug}`}
                          onClick={() => setOpen(false)}
                          className="font-heading text-base font-light transition-colors hover:text-primary"
                        >
                          {parent.name}
                        </Link>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 flex gap-4 border-t pt-6">
                    <Link
                      href="/shop?filter=featured"
                      onClick={() => setOpen(false)}
                      className="text-xs tracking-widest text-muted-foreground uppercase transition-colors hover:text-foreground"
                    >
                      Featured
                    </Link>
                    <Link
                      href="/shop?filter=new"
                      onClick={() => setOpen(false)}
                      className="text-xs tracking-widest text-muted-foreground uppercase transition-colors hover:text-foreground"
                    >
                      New Arrivals
                    </Link>
                    <Link
                      href="/shop?filter=bestseller"
                      onClick={() => setOpen(false)}
                      className="text-xs tracking-widest text-muted-foreground uppercase transition-colors hover:text-foreground"
                    >
                      Best Sellers
                    </Link>
                  </div>
                </div>

                {featuredParent?.image && (
                  <div className="relative hidden min-h-[280px] md:block">
                    <img
                      src={featuredParent.image.url}
                      alt={featuredParent.name}
                      className="absolute inset-0 size-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-foreground/60 to-transparent" />
                    <div className="absolute right-6 bottom-6 left-6">
                      <p className="text-xs tracking-widest text-white/80 uppercase">
                        Collection
                      </p>
                      <p className="mt-1 font-heading text-2xl font-light text-white">
                        {featuredParent.name}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
