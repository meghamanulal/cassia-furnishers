"use server";

import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/db/mongodb";
import { auth } from "@/lib/auth";
import Wishlist from "@/models/wishlist.model";
import Product from "@/models/product.model";
import type { ProductListItem } from "@/types/product";

export type WishlistActionResult = {
  success: boolean;
  message?: string;
  isWishlisted?: boolean;
};

async function getOrCreateWishlist(userId: string) {
  await connectDB();
  let wishlist = await Wishlist.findOne({ user: userId });
  if (!wishlist) {
    wishlist = await Wishlist.create({ user: userId, items: [] });
  }
  return wishlist;
}

export async function toggleWishlist(
  productId: string
): Promise<WishlistActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, message: "Please sign in to use wishlist." };
  }

  try {
    const wishlist = await getOrCreateWishlist(session.user.id);
    const index = wishlist.items.findIndex(
      (i) => String(i.product) === productId
    );

    if (index >= 0) {
      wishlist.items.splice(index, 1);
      await wishlist.save();
      revalidatePath("/account/wishlist");
      return { success: true, isWishlisted: false, message: "Removed from wishlist." };
    }

    const product = await Product.findOne({ _id: productId, status: "active" });
    if (!product) {
      return { success: false, message: "Product not found." };
    }

    wishlist.items.push({ product: product._id, addedAt: new Date() });
    await wishlist.save();
    revalidatePath("/account/wishlist");
    return { success: true, isWishlisted: true, message: "Added to wishlist." };
  } catch {
    return { success: false, message: "Failed to update wishlist." };
  }
}

export async function isProductWishlisted(
  productId: string
): Promise<boolean> {
  const session = await auth();
  if (!session?.user?.id) return false;

  await connectDB();
  const wishlist = await Wishlist.findOne({
    user: session.user.id,
    "items.product": productId,
  });
  return Boolean(wishlist);
}

export async function getWishlistProducts(): Promise<ProductListItem[]> {
  const session = await auth();
  if (!session?.user?.id) return [];

  await connectDB();
  const wishlist = await Wishlist.findOne({ user: session.user.id })
    .populate({
      path: "items.product",
      match: { status: "active" },
      populate: { path: "category", select: "name" },
    })
    .lean();

  if (!wishlist) return [];

  return wishlist.items
    .filter((item) => item.product)
    .map((item) => {
      const p = item.product as unknown as Record<string, unknown>;

      return {
        _id: String(p._id),
        name: p.name as string,
        slug: p.slug as string,
        shortDescription: p.shortDescription as string | undefined,
        price: p.price as number,
        compareAtPrice: p.compareAtPrice as number | undefined,
        images: p.images as ProductListItem["images"],
        categorySlug: p.categorySlug as string,
        categoryName: (p.category as { name?: string } | null)?.name,
        stock: p.stock as number,
        rating: p.rating as ProductListItem["rating"],
        isFeatured: p.isFeatured as boolean,
        isNewArrival: p.isNewArrival as boolean,
        isBestSeller: p.isBestSeller as boolean,
        isTrending: p.isTrending as boolean,
      };
    });
}
