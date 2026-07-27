export const siteConfig = {
  name: "Cassia Furnishers",
  tagline: "Crafted for Living",
  description:
    "Premium furniture for modern living. Discover handcrafted chairs, sofas, beds, and designer collections from Cassia Furnishers.",
  url: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  ogImage: "/opengraph-image",
  links: {
    instagram: "https://instagram.com/cassiafurnishers",
    pinterest: "https://pinterest.com/cassiafurnishers",
    linkedin: "https://linkedin.com/company/cassiafurnishers",
  },
  contact: {
    email: "cassiagroups2025@gmail.com",
    phone: "+91 90743 10541",
    /** Digits only, country code included — used for WhatsApp deep links. */
    whatsapp: "919074310541",
    address:
      "21/370, Sreenivasa Iyer Road, Chirayilpadam, Thirunakkara, Kottayam",
  },
  currency: {
    code: "INR",
    symbol: "₹",
    locale: "en-IN",
  },
  pagination: {
    defaultLimit: 24,
    maxLimit: 48,
  },
  defaultCategories: [
    "Chairs",
    "Beds",
    "Sofas",
    "Dining Tables",
    "Coffee Tables",
    "Office Chairs",
    "Wardrobes",
    "TV Units",
    "Bookshelves",
    "Study Tables",
    "Outdoor Furniture",
  ] as const,
} as const;

export type DefaultCategory = (typeof siteConfig.defaultCategories)[number];
