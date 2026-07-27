import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";
import type {
  IProductDimensions,
  IProductImage,
  IProductImportMeta,
  IProductRating,
  IProductSEO,
  IProductSpecification,
  ProductStatus,
} from "@/types";

export interface IProduct extends Document {
  name: string;
  slug: string;
  description?: string;
  shortDescription?: string;
  /** Parent category (e.g. Tables, Chairs). */
  parentCategory: Types.ObjectId;
  parentCategorySlug: string;
  /** Leaf subcategory (e.g. Dining Tables). */
  subcategory: Types.ObjectId;
  /** @deprecated Use subcategory — kept for existing indexes/populate paths. */
  category: Types.ObjectId;
  categorySlug: string;
  images: IProductImage[];
  price: number;
  compareAtPrice?: number;
  costPrice?: number;
  sku?: string;
  stock: number;
  lowStockThreshold: number;
  specifications: IProductSpecification[];
  dimensions?: IProductDimensions;
  /** Display size label, e.g. Standard, King, 6-Seater */
  size?: string;
  materials: string[];
  colors: string[];
  tags: string[];
  isFeatured: boolean;
  isNewArrival: boolean;
  isBestSeller: boolean;
  isTrending: boolean;
  status: ProductStatus;
  rating: IProductRating;
  seo: IProductSEO;
  importMeta?: IProductImportMeta;
  viewCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const productImageSchema = new Schema<IProductImage>(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
    alt: { type: String, default: "" },
    isPrimary: { type: Boolean, default: false },
    sortOrder: { type: Number, default: 0 },
  },
  { _id: false }
);

const specificationSchema = new Schema<IProductSpecification>(
  {
    key: { type: String, required: true },
    value: { type: String, required: true },
  },
  { _id: false }
);

const productSchema = new Schema<IProduct>(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
      maxlength: [200, "Product name cannot exceed 200 characters"],
    },
    slug: {
      type: String,
      required: [true, "Product slug is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: { type: String, maxlength: 5000 },
    shortDescription: { type: String, maxlength: 300 },
    parentCategory: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "Parent category is required"],
    },
    parentCategorySlug: { type: String, required: true },
    subcategory: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "Subcategory is required"],
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "Category is required"],
    },
    categorySlug: { type: String, required: true },
    images: {
      type: [productImageSchema],
      default: [],
      validate: {
        validator(images: IProductImage[]) {
          return images.length > 0;
        },
        message: "At least one product image is required",
      },
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [0, "Price cannot be negative"],
    },
    compareAtPrice: { type: Number, min: 0 },
    costPrice: { type: Number, min: 0, select: false },
    sku: { type: String, trim: true, uppercase: true },
    stock: { type: Number, default: 0, min: 0 },
    lowStockThreshold: { type: Number, default: 5, min: 0 },
    specifications: { type: [specificationSchema], default: [] },
    dimensions: {
      width: Number,
      height: Number,
      depth: Number,
      unit: { type: String, enum: ["cm", "in", "mm"], default: "cm" },
    },
    size: { type: String, trim: true, maxlength: 100 },
    materials: { type: [String], default: [] },
    colors: { type: [String], default: [] },
    tags: { type: [String], default: [] },
    isFeatured: { type: Boolean, default: false },
    isNewArrival: { type: Boolean, default: false },
    isBestSeller: { type: Boolean, default: false },
    isTrending: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ["draft", "active", "archived"],
      default: "active",
    },
    rating: {
      average: { type: Number, default: 0, min: 0, max: 5 },
      count: { type: Number, default: 0, min: 0 },
    },
    seo: {
      title: String,
      description: String,
      keywords: [String],
    },
    importMeta: {
      batchId: { type: Schema.Types.ObjectId, ref: "ImportBatch" },
      originalFilename: String,
      importMethod: {
        type: String,
        enum: ["folder", "ai", "manual", "cloudinary"],
      },
    },
    viewCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

productSchema.index({ parentCategory: 1, status: 1, createdAt: -1 });
productSchema.index({ subcategory: 1, status: 1, createdAt: -1 });
productSchema.index({ parentCategorySlug: 1, status: 1, price: 1 });
productSchema.index({ category: 1, status: 1, createdAt: -1 });
productSchema.index({ categorySlug: 1, status: 1, price: 1 });
productSchema.index({ status: 1, isFeatured: 1 });
productSchema.index({ status: 1, isNewArrival: 1 });
productSchema.index({ status: 1, isBestSeller: 1 });
productSchema.index({ status: 1, isTrending: 1 });
productSchema.index({ price: 1 });
productSchema.index({ stock: 1 });
productSchema.index({ sku: 1 }, { unique: true, sparse: true });
productSchema.index(
  {
    name: "text",
    description: "text",
    tags: "text",
    shortDescription: "text",
  },
  {
    weights: {
      name: 10,
      tags: 5,
      shortDescription: 3,
      description: 1,
    },
  }
);

if (process.env.NODE_ENV !== "production" && mongoose.models.Product) {
  mongoose.deleteModel("Product");
}

const Product: Model<IProduct> =
  mongoose.models.Product ?? mongoose.model<IProduct>("Product", productSchema);

export default Product;
