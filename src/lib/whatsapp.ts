import { siteConfig } from "@/config/site";

export function getWhatsAppEnquiryUrl(options?: {
  productName?: string;
  productSlug?: string;
}): string {
  const number = siteConfig.contact.whatsapp;
  const productName = options?.productName;
  const productUrl = options?.productSlug
    ? `${siteConfig.url}/product/${options.productSlug}`
    : undefined;

  let message = "Hi Cassia Furnishers, I'd like to enquire about a product.";

  if (productName && productUrl) {
    message = `Hi Cassia Furnishers, I'd like to enquire about "${productName}".\n\nProduct link: ${productUrl}`;
  } else if (productName) {
    message = `Hi Cassia Furnishers, I'd like to enquire about "${productName}".`;
  }

  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
