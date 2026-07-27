import type { Types } from "mongoose";

// ─── Enums ───────────────────────────────────────────────────────────────────

export type UserRole = "customer" | "admin";

export type ProductStatus = "draft" | "active" | "archived";

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded";

export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";

export type AddressType = "shipping" | "billing" | "both";

export type CouponType = "percentage" | "fixed";

export type ImportBatchStatus = "processing" | "completed" | "failed";

export type ImportMethod = "folder" | "ai" | "manual" | "cloudinary";

export type InquiryStatus = "new" | "contacted" | "closed";

// ─── Sub-documents ───────────────────────────────────────────────────────────

export interface IProductImage {
  url: string;
  publicId: string;
  alt: string;
  isPrimary: boolean;
  sortOrder: number;
}

export interface IProductSpecification {
  key: string;
  value: string;
}

export interface IProductDimensions {
  width?: number;
  height?: number;
  depth?: number;
  unit: "cm" | "in" | "mm";
}

export interface IProductRating {
  average: number;
  count: number;
}

export interface IProductSEO {
  title?: string;
  description?: string;
  keywords?: string[];
}

export interface IProductImportMeta {
  batchId?: Types.ObjectId;
  originalFilename?: string;
  importMethod?: ImportMethod;
}

export interface ICategoryImage {
  url: string;
  publicId: string;
  alt: string;
}

export interface IOrderItem {
  product: Types.ObjectId;
  name: string;
  slug: string;
  image: string;
  price: number;
  quantity: number;
  sku?: string;
}

export interface IOrderAddress {
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface IOrderStatusHistory {
  status: OrderStatus;
  timestamp: Date;
  note?: string;
}

export interface ICartItem {
  product: Types.ObjectId;
  quantity: number;
  addedAt: Date;
}

export interface IWishlistItem {
  product: Types.ObjectId;
  addedAt: Date;
}

export interface IImportError {
  file: string;
  message: string;
}

// ─── API Response Types ──────────────────────────────────────────────────────

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// ─── Filter Types ────────────────────────────────────────────────────────────

export type ProductSortOption =
  | "newest"
  | "oldest"
  | "price-asc"
  | "price-desc"
  | "name-asc"
  | "name-desc"
  | "popular";

export interface ProductFilters {
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  search?: string;
  isFeatured?: boolean;
  isNewArrival?: boolean;
  isBestSeller?: boolean;
  isTrending?: boolean;
  sort?: ProductSortOption;
  page?: number;
  limit?: number;
}

// ─── AI Import Types (Phase 4) ───────────────────────────────────────────────

export type FurnitureCategory =
  | "Chair"
  | "Bed"
  | "Sofa"
  | "Table"
  | "Wardrobe"
  | "Bookshelf"
  | "TV Unit"
  | "Outdoor";

export interface IImageAnalysisResult {
  category: FurnitureCategory;
  confidence: number;
  suggestedName: string;
  materials?: string[];
  colors?: string[];
}
