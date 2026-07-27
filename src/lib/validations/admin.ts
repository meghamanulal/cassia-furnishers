import { z } from "zod";

const optionalDimension = z
  .union([z.coerce.number().min(0), z.literal("")])
  .optional()
  .transform((v) => (v === "" || v === undefined ? undefined : v));

export const productFormSchema = z.object({
  name: z.string().min(2).max(200),
  slug: z.string().min(2).max(200).regex(/^[a-z0-9-]+$/, "Slug must be lowercase with hyphens"),
  description: z.string().max(5000).optional(),
  shortDescription: z.string().max(300).optional(),
  parentCategoryId: z.string().min(1),
  subcategoryId: z.string().min(1),
  price: z.coerce.number().min(0),
  compareAtPrice: z
    .union([z.coerce.number().min(0), z.literal("")])
    .optional()
    .transform((v) => (v === "" || v === undefined ? undefined : v)),
  stock: z.coerce.number().min(0).default(0),
  sku: z.string().max(50).optional(),
  status: z.enum(["draft", "active", "archived"]).default("active"),
  isFeatured: z.coerce.boolean().optional(),
  isNewArrival: z.coerce.boolean().optional(),
  isBestSeller: z.coerce.boolean().optional(),
  isTrending: z.coerce.boolean().optional(),
  materials: z.string().optional(),
  colors: z.string().optional(),
  size: z.string().max(100).optional(),
  dimensionWidth: optionalDimension,
  dimensionHeight: optionalDimension,
  dimensionDepth: optionalDimension,
  dimensionUnit: z.enum(["cm", "in", "mm"]).default("cm"),
  imageUrl: z
    .union([z.string().url(), z.literal("")])
    .optional()
    .transform((v) => (v === "" || v === undefined ? undefined : v)),
  imageAlt: z.string().optional(),
  imagesJson: z.string().optional(),
});

export const categoryFormSchema = z.object({
  name: z.string().min(2).max(100),
  slug: z.string().min(2).max(100).regex(/^[a-z0-9-]+$/),
  description: z.string().max(500).optional(),
  isActive: z.coerce.boolean().default(true),
  sortOrder: z.coerce.number().min(0).default(0),
  parentCategoryId: z
    .string()
    .optional()
    .transform((value) => (value && value.trim() ? value.trim() : undefined)),
});

export const orderStatusSchema = z.object({
  status: z.enum([
    "pending",
    "confirmed",
    "processing",
    "shipped",
    "delivered",
    "cancelled",
    "refunded",
  ]),
  trackingNumber: z.string().max(100).optional(),
  note: z.string().max(500).optional(),
});

export type ProductFormInput = z.infer<typeof productFormSchema>;
export type CategoryFormInput = z.infer<typeof categoryFormSchema>;
