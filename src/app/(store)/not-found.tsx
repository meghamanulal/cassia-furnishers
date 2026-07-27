import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function StoreNotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-6 text-center">
      <p className="font-heading text-8xl font-light text-muted-foreground/40">
        404
      </p>
      <h1 className="mt-4 font-heading text-3xl font-light">Page not found</h1>
      <p className="mt-4 text-muted-foreground">
        The page you&apos;re looking for doesn&apos;t exist or has been moved.
      </p>
      <Button
        render={<Link href="/" />}
        className="mt-8"
        nativeButton={false}
      >
        Return home
      </Button>
    </div>
  );
}
