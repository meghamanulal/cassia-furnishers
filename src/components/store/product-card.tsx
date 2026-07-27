"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import type { ProductListItem } from "@/types/product";
import { Badge } from "@/components/ui/badge";
import { getWhatsAppEnquiryUrl } from "@/lib/whatsapp";
import { MessageCircle } from "lucide-react";

interface ProductCardProps {
  product: ProductListItem;
}

export function ProductCard({ product }: ProductCardProps) {
  const primaryImage =
    product.images.find((img) => img.isPrimary) ?? product.images[0];

  return (
    <motion.div
      whileHover={{ y: -6 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="group relative flex flex-col"
    >
      <Link href={`/product/${product.slug}`} className="flex flex-col">
        <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-muted premium-shadow">
          {primaryImage && (
            <Image
              src={primaryImage.url}
              alt={primaryImage.alt || product.name}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
          )}
          <div className="absolute inset-0 bg-foreground/0 transition-colors duration-500 group-hover:bg-foreground/5" />

          <div className="absolute top-3 left-3 flex flex-col gap-1.5">
            {product.isNewArrival && (
              <Badge
                variant="outline"
                className="bg-background/95 text-[0.65rem] font-semibold tracking-wider uppercase shadow-sm backdrop-blur-sm"
              >
                New
              </Badge>
            )}
          </div>

          {product.stock === 0 && (
            <div className="absolute inset-0 flex items-center justify-center bg-background/70 backdrop-blur-[2px]">
              <span className="text-xs font-medium tracking-[0.2em] uppercase">
                Sold Out
              </span>
            </div>
          )}
        </div>

        <div className="mt-5 space-y-1.5">
          {product.categoryName && (
            <p className="text-[0.65rem] tracking-[0.2em] text-muted-foreground uppercase">
              {product.categoryName}
            </p>
          )}
          <h3 className="font-heading text-lg font-light leading-snug transition-colors group-hover:text-primary md:text-xl">
            {product.name}
          </h3>
        </div>
      </Link>

      <a
        href={getWhatsAppEnquiryUrl({
          productName: product.name,
          productSlug: product.slug,
        })}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 inline-flex h-8 w-fit items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-medium tracking-wide text-primary-foreground uppercase transition-colors hover:bg-primary/80"
      >
        <MessageCircle className="size-3.5" />
        Enquire
      </a>
    </motion.div>
  );
}
