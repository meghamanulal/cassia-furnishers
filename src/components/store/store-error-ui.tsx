"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function StoreErrorUI({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-6 text-center">
      <p className="text-sm tracking-widest text-muted-foreground uppercase">
        Something went wrong
      </p>
      <h1 className="mt-4 font-heading text-3xl font-light">
        We couldn&apos;t load this page
      </h1>
      <p className="mt-4 text-muted-foreground">
        Please try again or return to the shop.
      </p>
      <div className="mt-8 flex gap-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex h-9 items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/80"
        >
          Try again
        </button>
        <Link
          href="/shop"
          className="inline-flex h-9 items-center justify-center rounded-lg border border-border bg-background px-4 text-sm font-medium hover:bg-muted"
        >
          Back to shop
        </Link>
      </div>
    </div>
  );
}
