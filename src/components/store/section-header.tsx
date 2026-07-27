"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";

interface SectionHeaderProps {
  label?: string;
  title: string;
  description?: string;
  href?: string;
  linkText?: string;
}

export function SectionHeader({
  label,
  title,
  description,
  href,
  linkText = "View all",
}: SectionHeaderProps) {
  return (
    <Reveal className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {label && (
          <motion.p
            initial={{ opacity: 0, x: -12 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="text-[0.65rem] font-medium tracking-[0.3em] text-gold uppercase"
          >
            {label}
          </motion.p>
        )}
        <h2 className="mt-2 font-heading text-3xl font-light tracking-tight md:text-4xl lg:text-[2.75rem]">
          {title}
        </h2>
        {description && (
          <p className="mt-3 max-w-lg text-muted-foreground">{description}</p>
        )}
      </div>
      {href && (
        <Link
          href={href}
          className="group inline-flex items-center gap-2 text-sm tracking-wide text-muted-foreground transition-colors hover:text-foreground"
        >
          {linkText}
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
        </Link>
      )}
    </Reveal>
  );
}
