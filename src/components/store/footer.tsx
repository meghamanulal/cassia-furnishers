"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { siteConfig } from "@/config/site";
import type { CategoryTreeItem } from "@/types/product";

const FOOTER_LOGO = "/brand/cassia-groups-logo.png";
const FOOTER_HEADING_CLASS =
  "text-sm font-semibold tracking-[0.18em] text-foreground uppercase";

interface StoreFooterProps {
  categories: CategoryTreeItem[];
}

export function StoreFooter({ categories }: StoreFooterProps) {
  return (
    <footer className="border-t bg-cream/50">
      <div className="mx-auto max-w-7xl px-6 py-20">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-1"
          >
            <Link href="/" className="inline-block">
              <Image
                src={FOOTER_LOGO}
                alt="Cassia Groups"
                width={180}
                height={140}
                className="h-auto w-40 object-contain"
              />
            </Link>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-muted-foreground">
              {siteConfig.description}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <h4 className={FOOTER_HEADING_CLASS}>Shop</h4>
            <ul className="mt-5 space-y-3">
              <li>
                <Link href="/shop" className="text-sm transition-colors hover:text-primary">
                  All Products
                </Link>
              </li>
              {categories.slice(0, 6).map((cat) => (
                <li key={cat._id}>
                  <Link
                    href={`/shop/${cat.slug}`}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <h4 className={FOOTER_HEADING_CLASS}>Company</h4>
            <ul className="mt-5 space-y-3 text-sm">
              <li>
                <Link href="/about" className="text-muted-foreground transition-colors hover:text-foreground">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-muted-foreground transition-colors hover:text-foreground">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/shop?filter=featured" className="text-muted-foreground transition-colors hover:text-foreground">
                  Collections
                </Link>
              </li>
            </ul>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <h4 className={FOOTER_HEADING_CLASS}>Contact</h4>
            <ul className="mt-5 space-y-3 text-sm text-muted-foreground">
              <li>
                <a href={`mailto:${siteConfig.contact.email}`} className="transition-colors hover:text-foreground">
                  {siteConfig.contact.email}
                </a>
              </li>
              <li>{siteConfig.contact.phone}</li>
              <li>{siteConfig.contact.address}</li>
            </ul>
          </motion.div>
        </div>
      </div>
      <div className="border-t border-border/60 px-6 py-6 text-center text-xs tracking-wide text-muted-foreground">
        © {new Date().getFullYear()} {siteConfig.name}. All rights reserved.
      </div>
    </footer>
  );
}
