"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/** Catalog and utility pages use native scroll — Lenis fights wheel events there. */
const NATIVE_SCROLL_PREFIXES = [
  "/shop",
  "/product",
  "/cart",
  "/checkout",
  "/account",
  "/search",
  "/login",
  "/register",
];

function shouldUseNativeScroll(pathname: string): boolean {
  return NATIVE_SCROLL_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

function clearLenisStyles() {
  document.documentElement.classList.remove("lenis", "lenis-smooth");
  document.documentElement.style.removeProperty("height");
  document.body.style.removeProperty("height");
  document.body.style.removeProperty("overflow");
}

export function SmoothScrollProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  useEffect(() => {
    const nativeScroll = shouldUseNativeScroll(pathname);

    if (nativeScroll) {
      clearLenisStyles();
      ScrollTrigger.refresh();
      return;
    }

    let destroyed = false;
    let lenis: InstanceType<typeof import("lenis").default> | null = null;
    let tickerCallback: ((time: number) => void) | null = null;
    let scrollCallback: (() => void) | null = null;

    import("lenis").then(({ default: Lenis }) => {
      if (destroyed) return;

      lenis = new Lenis({
        duration: 1.1,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        autoRaf: false,
      });

      scrollCallback = () => ScrollTrigger.update();
      lenis.on("scroll", scrollCallback);

      tickerCallback = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(tickerCallback);
      gsap.ticker.lagSmoothing(0);

      ScrollTrigger.refresh();
      window.dispatchEvent(new CustomEvent("lenis:ready"));
    });

    return () => {
      destroyed = true;
      if (tickerCallback) {
        gsap.ticker.remove(tickerCallback);
      }
      if (lenis && scrollCallback) {
        lenis.off("scroll", scrollCallback);
      }
      lenis?.destroy();
      clearLenisStyles();
      ScrollTrigger.refresh();
    };
  }, [pathname]);

  return <>{children}</>;
}
