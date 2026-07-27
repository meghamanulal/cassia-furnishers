import Link from "next/link";
import { siteConfig } from "@/config/site";

interface AuthLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle: string;
}

export function AuthLayout({ children, title, subtitle }: AuthLayoutProps) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Brand panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-primary p-12 text-primary-foreground lg:flex">
        <div
          className="pointer-events-none absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 50%, oklch(0.85 0.08 80) 0%, transparent 50%), radial-gradient(circle at 80% 20%, oklch(0.75 0.06 60) 0%, transparent 40%)",
          }}
        />

        <Link
          href="/"
          className="relative z-10 font-heading text-2xl font-light tracking-widest uppercase"
        >
          {siteConfig.name}
        </Link>

        <div className="relative z-10 space-y-6">
          <blockquote className="font-heading text-4xl font-light leading-tight tracking-tight">
            Furniture that transforms
            <br />
            <span className="italic">how you live.</span>
          </blockquote>
          <p className="max-w-md text-sm leading-relaxed text-primary-foreground/70">
            {siteConfig.description}
          </p>
        </div>

        <p className="relative z-10 text-xs tracking-widest text-primary-foreground/50 uppercase">
          Est. 2026 — Crafted for Living
        </p>
      </div>

      {/* Form panel */}
      <div className="flex flex-col items-center justify-center px-6 py-12 sm:px-12">
        <div className="mb-8 w-full max-w-md lg:hidden">
          <Link
            href="/"
            className="font-heading text-xl font-light tracking-widest uppercase"
          >
            {siteConfig.name}
          </Link>
        </div>

        <div className="w-full max-w-md space-y-2 text-center lg:text-left">
          <h1 className="font-heading text-3xl font-light tracking-tight">
            {title}
          </h1>
          <p className="text-sm text-muted-foreground">{subtitle}</p>
        </div>

        <div className="mt-8 w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}
