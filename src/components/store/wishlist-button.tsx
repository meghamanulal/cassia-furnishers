"use client";

import { useState, useTransition } from "react";
import { motion } from "framer-motion";
import { toggleWishlist } from "@/actions/wishlist";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Heart } from "lucide-react";
import { cn } from "@/lib/utils";

interface WishlistButtonProps {
  productId: string;
  initialWishlisted?: boolean;
}

export function WishlistButton({
  productId,
  initialWishlisted = false,
}: WishlistButtonProps) {
  const [wishlisted, setWishlisted] = useState(initialWishlisted);
  const [isPending, startTransition] = useTransition();

  function handleToggle() {
    startTransition(async () => {
      const result = await toggleWishlist(productId);
      if (result.success && result.isWishlisted !== undefined) {
        setWishlisted(result.isWishlisted);
        toast.success(result.message);
      } else {
        toast.error(result.message ?? "Failed to update wishlist");
      }
    });
  }

  return (
    <Button
      variant="outline"
      size="icon"
      onClick={handleToggle}
      disabled={isPending}
      aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
      className="size-12"
    >
      <motion.span
        whileTap={{ scale: 0.88 }}
        animate={wishlisted ? { scale: [1, 1.2, 1] } : { scale: 1 }}
        transition={{ duration: 0.35 }}
        className="inline-flex"
      >
        <Heart
          className={cn(
            "size-5 transition-colors duration-300",
            wishlisted && "fill-primary text-primary"
          )}
        />
      </motion.span>
    </Button>
  );
}
