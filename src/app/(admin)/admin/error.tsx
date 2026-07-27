"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function AdminError({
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
    <div className="flex min-h-[50vh] flex-col items-center justify-center text-center">
      <h1 className="font-heading text-2xl font-light">Admin error</h1>
      <p className="mt-3 text-muted-foreground">
        Something went wrong loading this page.
      </p>
      <div className="mt-6 flex gap-3">
        <Button onClick={reset}>Try again</Button>
        <Button
          render={<Link href="/admin/dashboard" />}
          variant="outline"
          nativeButton={false}
        >
          Dashboard
        </Button>
      </div>
    </div>
  );
}
