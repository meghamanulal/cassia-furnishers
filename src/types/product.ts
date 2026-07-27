import type { IProductImage, IProductRating, IProductSpecification } from "@/types";

/** Serialized product for lists and client components */
export interface ProductListItem {
  _id: string;
  name: string;
  slug: string;
  shortDescription?: string;
  price: number;
  compareAtPrice?: number;
  images: IProductImage[];
  categorySlug: string;
  categoryName?: string;
  stock: number;
  rating: IProductRating;
  isFeatured: boolean;
  isNewArrival: boolean;
  isBestSeller: boolean;
  isTrending: boolean;
}

export interface ProductDetail extends ProductListItem {
  description?: string;
  specifications: IProductSpecification[];
  materials: string[];
  colors: string[];
  tags: string[];
  sku?: string;
  size?: string;
  dimensions?: {
    width?: number;
    height?: number;
    depth?: number;
    unit: string;
  };
}

export interface CategoryListItem {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  image?: { url: string; alt: string };
  productCount: number;
  parentCategory?: string | null;
  parentSlug?: string | null;
  parentName?: string | null;
  sortOrder: number;
}

export interface CategoryTreeItem extends CategoryListItem {
  children: CategoryListItem[];
}

export interface CartLineItem {
  productId: string;
  name: string;
  slug: string;
  image: string;
  price: number;
  quantity: number;
  stock: number;
}

export interface CartSummary {
  items: CartLineItem[];
  subtotal: number;
  itemCount: number;
  couponCode?: string;
  couponDiscount: number;
  total: number;
}
