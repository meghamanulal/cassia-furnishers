"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface SearchOverlayProps {
  open: boolean;
  onClose: () => void;
}

export function SearchOverlay({ open, onClose }: SearchOverlayProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
      onClose();
      setQuery("");
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-40 bg-foreground/20 backdrop-blur-md"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, y: -24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -24 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="fixed top-[4.5rem] right-0 left-0 z-50 border-b bg-background/95 px-6 py-8 shadow-2xl backdrop-blur-xl"
          >
            <form
              onSubmit={handleSubmit}
              className="mx-auto flex max-w-3xl flex-col gap-4 sm:flex-row sm:items-center"
            >
              <div className="relative flex-1">
                <Search className="absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search chairs, beds, sofas..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  autoFocus
                  className="h-14 border-0 bg-muted/50 pl-12 text-lg shadow-none focus-visible:ring-1"
                />
              </div>
              <div className="flex gap-2">
                <Button type="submit" size="lg" className="h-14 px-8 tracking-wide uppercase">
                  Search
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-14"
                  onClick={onClose}
                  aria-label="Close search"
                >
                  <X className="size-5" />
                </Button>
              </div>
            </form>
            <p className="mx-auto mt-4 max-w-3xl text-center text-xs tracking-wide text-muted-foreground">
              Try &ldquo;velvet chair&rdquo;, &ldquo;dining table&rdquo;, or &ldquo;platform bed&rdquo;
            </p>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
