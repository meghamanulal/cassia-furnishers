import type {
  InquiryStatus,
  OrderStatus,
  PaymentStatus,
  ProductStatus,
  UserRole,
} from "@/types";

export const USER_ROLES: Record<string, UserRole> = {
  CUSTOMER: "customer",
  ADMIN: "admin",
} as const;

export const PRODUCT_STATUS: Record<string, ProductStatus> = {
  DRAFT: "draft",
  ACTIVE: "active",
  ARCHIVED: "archived",
} as const;

export const ORDER_STATUS: Record<string, OrderStatus> = {
  PENDING: "pending",
  CONFIRMED: "confirmed",
  PROCESSING: "processing",
  SHIPPED: "shipped",
  DELIVERED: "delivered",
  CANCELLED: "cancelled",
  REFUNDED: "refunded",
} as const;

export const PAYMENT_STATUS: Record<string, PaymentStatus> = {
  PENDING: "pending",
  PAID: "paid",
  FAILED: "failed",
  REFUNDED: "refunded",
} as const;

export const INQUIRY_STATUS: Record<string, InquiryStatus> = {
  NEW: "new",
  CONTACTED: "contacted",
  CLOSED: "closed",
} as const;

export const INQUIRY_STATUS_LABELS: Record<InquiryStatus, string> = {
  new: "New",
  contacted: "Contacted",
  closed: "Closed",
};

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
  refunded: "Refunded",
};

export const PRODUCT_SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "name-asc", label: "Name: A–Z" },
  { value: "name-desc", label: "Name: Z–A" },
  { value: "popular", label: "Most Popular" },
] as const;

export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
] as const;

export const MAX_ZIP_SIZE_MB = 500;
export const MAX_IMAGE_SIZE_MB = 10;

export const RATE_LIMITS = {
  AUTH: { windowMs: 15 * 60 * 1000, max: 10 },
  API: { windowMs: 60 * 1000, max: 60 },
  IMPORT: { windowMs: 60 * 60 * 1000, max: 5 },
} as const;

/** Closed inquiries are auto-deleted after this period. */
export const CLOSED_INQUIRY_RETENTION_DAYS = 30;
export const CLOSED_INQUIRY_RETENTION_SECONDS =
  CLOSED_INQUIRY_RETENTION_DAYS * 24 * 60 * 60;

/** Filename keyword → category mapping for flat-file import (Phase 4) */
export const FILENAME_CATEGORY_KEYWORDS: Record<string, string> = {
  chair: "Chairs",
  chairs: "Chairs",
  bed: "Beds",
  beds: "Beds",
  sofa: "Sofas",
  sofas: "Sofas",
  couch: "Sofas",
  "dining-table": "Dining Tables",
  "dining-tables": "Dining Tables",
  "coffee-table": "Coffee Tables",
  "coffee-tables": "Coffee Tables",
  table: "Dining Tables",
  "office-chair": "Office Chairs",
  "office-chairs": "Office Chairs",
  wardrobe: "Wardrobes",
  wardrobes: "Wardrobes",
  "tv-unit": "TV Units",
  "tv-units": "TV Units",
  bookshelf: "Bookshelves",
  bookshelves: "Bookshelves",
  shelf: "Bookshelves",
  "study-table": "Study Tables",
  "study-tables": "Study Tables",
  desk: "Study Tables",
  outdoor: "Outdoor Furniture",
  patio: "Outdoor Furniture",
  garden: "Outdoor Furniture",
};
