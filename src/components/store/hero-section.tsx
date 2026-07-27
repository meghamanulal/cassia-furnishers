"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ChevronDown } from "lucide-react";
import { DEFAULT_HOMEPAGE_HERO_ALT } from "@/config/hero";

gsap.registerPlugin(ScrollTrigger);

interface HeroSectionProps {
  tagline: string;
  heroImage: string;
}

export function HeroSection({ tagline, heroImage }: HeroSectionProps) {
  const heroAlt = DEFAULT_HOMEPAGE_HERO_ALT;
  const containerRef = useRef<HTMLElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const tl = gsap.timeline({ defaults: { ease: "power4.out" } });
      tl.from(".hero-eyebrow", { y: 20, opacity: 0, duration: 0.8 })
        .from(".hero-tagline", { y: 30, opacity: 0, duration: 0.9 }, "-=0.5")
        .from(".hero-title", { y: 60, opacity: 0, duration: 1.1 }, "-=0.6")
        .from(".hero-desc", { y: 30, opacity: 0, duration: 0.8 }, "-=0.7")
        .from(".hero-cta", { y: 24, opacity: 0, duration: 0.7, stagger: 0.15 }, "-=0.5")
        .from(".hero-scroll", { opacity: 0, duration: 0.6 }, "-=0.3");

      if (imageRef.current) {
        gsap.to(imageRef.current, {
          scale: 1.08,
          ease: "none",
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top top",
            end: "bottom top",
            scrub: 1.2,
            invalidateOnRefresh: true,
          },
        });
      }

      const refresh = () => ScrollTrigger.refresh();
      window.addEventListener("lenis:ready", refresh);
      refresh();

      return () => {
        window.removeEventListener("lenis:ready", refresh);
      };
    },
    { scope: containerRef }
  );

  return (
    <section
      ref={containerRef}
      className="relative flex min-h-[92vh] items-center overflow-hidden"
    >
      <div ref={imageRef} className="absolute inset-0 will-change-transform">
        <Image
          src={heroImage}
          alt={heroAlt}
          fill
          priority
          fetchPriority="high"
          quality={85}
          className="object-cover"
          sizes="100vw"
        />
      </div>
      <div className="grain-overlay absolute inset-0 bg-gradient-to-r from-background via-background/75 to-background/20" />
      <div className="absolute inset-0 bg-gradient-to-t from-background/40 via-transparent to-transparent" />

      <div className="relative mx-auto w-full max-w-7xl px-6 py-28 lg:py-32">
        <p className="hero-eyebrow text-[0.65rem] font-medium tracking-[0.35em] text-gold uppercase">
          Premium Furniture
        </p>
        <p className="hero-tagline mt-4 text-sm tracking-[0.25em] text-muted-foreground uppercase">
          {tagline}
        </p>
        <h1 className="hero-title mt-6 max-w-3xl font-heading text-5xl font-light leading-[1.08] tracking-tight md:text-6xl lg:text-7xl xl:text-[5.25rem]">
          Furniture crafted for the way you live
        </h1>
        <p className="hero-desc mt-8 max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg">
          Discover timeless pieces designed with premium materials and
          meticulous attention to detail — made to elevate every room.
        </p>
        <div className="mt-12 flex flex-wrap gap-4">
          <Button
            render={<Link href="/shop" />}
            size="lg"
            className="hero-cta h-12 px-8 tracking-[0.15em] uppercase"
            nativeButton={false}
          >
            Explore Collection
          </Button>
          <Button
            render={<Link href="/about" />}
            variant="outline"
            size="lg"
            className="hero-cta h-12 border-foreground/20 bg-background/50 px-8 tracking-[0.15em] uppercase backdrop-blur-sm"
            nativeButton={false}
          >
            Our Story
          </Button>
        </div>
      </div>

      <motion.div
        className="hero-scroll absolute bottom-8 left-1/2 -translate-x-1/2"
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
      >
        <ChevronDown className="size-5 text-muted-foreground/60" />
      </motion.div>
    </section>
  );
}
