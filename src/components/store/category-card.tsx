"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { getCategoryImageAlt, getCategoryImageUrl } from "@/lib/categories/images";
import type { CategoryListItem } from "@/types/product";

interface CategoryCardProps {
  category: CategoryListItem;
  index?: number;
}

export function CategoryCard({ category, index = 0 }: CategoryCardProps) {
  const imageUrl =
    category.image?.url ?? getCategoryImageUrl(category.slug);
  const isLocalCategoryImage = imageUrl?.startsWith("/category-images");

  return (
    <motion.div
      className="h-full w-full"
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.6, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}
    >
      <Link
        href={`/shop/${category.slug}`}
        className="group relative block h-full aspect-[4/5] overflow-hidden rounded-2xl bg-muted premium-shadow"
      >
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={getCategoryImageAlt(category.name)}
            fill
            unoptimized={isLocalCategoryImage}
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
            sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-cream to-muted" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-foreground/70 via-foreground/10 to-transparent transition-opacity duration-500 group-hover:from-foreground/80" />
        <div className="absolute inset-0 flex flex-col justify-end p-5">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-[0.65rem] tracking-[0.2em] text-white/70 uppercase">
                Collection
              </p>
              <h3 className="mt-1 font-heading text-xl font-light text-white md:text-2xl">
                {category.name}
              </h3>
              {category.productCount > 0 && (
                <p className="mt-1 text-xs text-white/60">
                  {category.productCount} pieces
                </p>
              )}
            </div>
            <motion.span
              className="flex size-10 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-sm"
              whileHover={{ scale: 1.1, rotate: 45 }}
              transition={{ type: "spring", stiffness: 400 }}
            >
              <ArrowUpRight className="size-4" />
            </motion.span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
