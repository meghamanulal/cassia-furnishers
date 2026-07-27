"use client";

import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export function NewsletterForm() {
  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    toast.info("Newsletter subscriptions will be available soon.");
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto mt-8 flex max-w-md gap-2"
    >
      <input
        type="email"
        placeholder="Your email"
        className="h-10 flex-1 rounded-lg border bg-transparent px-3 text-sm outline-none focus:border-ring"
        aria-label="Email address"
      />
      <Button type="submit">Subscribe</Button>
    </form>
  );
}
