import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getWhatsAppEnquiryUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

interface WhatsAppEnquiryButtonProps {
  productName: string;
  productSlug: string;
  className?: string;
  size?: "default" | "sm" | "lg";
  variant?: "default" | "outline" | "secondary";
}

export function WhatsAppEnquiryButton({
  productName,
  productSlug,
  className,
  size = "lg",
  variant = "default",
}: WhatsAppEnquiryButtonProps) {
  return (
    <Button
      render={
        <a
          href={getWhatsAppEnquiryUrl({ productName, productSlug })}
          target="_blank"
          rel="noopener noreferrer"
        />
      }
      size={size}
      variant={variant}
      className={cn("gap-2 tracking-wide uppercase", className)}
      nativeButton={false}
    >
      <MessageCircle className="size-4" />
      Enquire on WhatsApp
    </Button>
  );
}
