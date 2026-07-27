import { cookies } from "next/headers";
import { connectDB } from "@/lib/db/mongodb";
import { auth } from "@/lib/auth";
import Cart from "@/models/cart.model";
import Product from "@/models/product.model";
import type { CartSummary, CartLineItem } from "@/types/product";
import Coupon from "@/models/coupon.model";

const CART_COOKIE = "cassia_cart_session";
const CART_MAX_AGE = 30 * 24 * 60 * 60;

const CART_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  maxAge: CART_MAX_AGE,
  path: "/",
};

/** Read-only — safe in Server Components (no cookie writes). */
export async function readCartSessionId(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get(CART_COOKIE)?.value;
}

/** Creates the guest session cookie — only call from Server Actions or Route Handlers. */
export async function ensureCartSessionId(): Promise<string> {
  const cookieStore = await cookies();
  const existing = cookieStore.get(CART_COOKIE)?.value;
  if (existing) return existing;

  const sessionId = crypto.randomUUID();
  cookieStore.set(CART_COOKIE, sessionId, CART_COOKIE_OPTIONS);
  return sessionId;
}

export async function getCartOwner(options?: {
  ensureSession?: boolean;
}): Promise<{
  userId?: string;
  sessionId?: string;
}> {
  const session = await auth();
  if (session?.user?.id) {
    return { userId: session.user.id };
  }

  if (options?.ensureSession) {
    const sessionId = await ensureCartSessionId();
    return { sessionId };
  }

  const sessionId = await readCartSessionId();
  return { sessionId };
}

export async function getOrCreateCart() {
  await connectDB();
  const owner = await getCartOwner({ ensureSession: true });

  if (owner.userId) {
    let cart = await Cart.findOne({ user: owner.userId });
    if (!cart) {
      cart = await Cart.create({ user: owner.userId, items: [] });
    }
    return cart;
  }

  if (!owner.sessionId) {
    throw new Error("Guest cart session is missing.");
  }

  let cart = await Cart.findOne({ sessionId: owner.sessionId });
  if (!cart) {
    cart = await Cart.create({ sessionId: owner.sessionId, items: [] });
  }
  return cart;
}

async function calculateCouponDiscount(
  code: string | undefined,
  subtotal: number
): Promise<{ discount: number; code?: string }> {
  if (!code) return { discount: 0 };

  const coupon = await Coupon.findOne({
    code: code.toUpperCase(),
    isActive: true,
    $or: [{ expiresAt: { $exists: false } }, { expiresAt: { $gt: new Date() } }],
  });

  if (!coupon) return { discount: 0 };
  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
    return { discount: 0 };
  }
  if (subtotal < coupon.minOrderAmount) return { discount: 0 };

  let discount = 0;
  if (coupon.type === "percentage") {
    discount = Math.round((subtotal * coupon.value) / 100);
    if (coupon.maxDiscount) {
      discount = Math.min(discount, coupon.maxDiscount);
    }
  } else {
    discount = coupon.value;
  }

  return { discount: Math.min(discount, subtotal), code: coupon.code };
}

const EMPTY_CART_SUMMARY: CartSummary = {
  items: [],
  subtotal: 0,
  itemCount: 0,
  couponDiscount: 0,
  total: 0,
};

export async function getCartSummary(options?: {
  readOnly?: boolean;
}): Promise<CartSummary> {
  await connectDB();

  let cart;
  if (options?.readOnly) {
    const owner = await getCartOwner({ ensureSession: false });
    if (!owner.userId && !owner.sessionId) {
      return EMPTY_CART_SUMMARY;
    }
    cart = owner.userId
      ? await Cart.findOne({ user: owner.userId })
      : await Cart.findOne({ sessionId: owner.sessionId });
    if (!cart || cart.items.length === 0) {
      return EMPTY_CART_SUMMARY;
    }
  } else {
    cart = await getOrCreateCart();
    if (cart.items.length === 0) {
      return EMPTY_CART_SUMMARY;
    }
  }

  const productIds = cart.items.map((i) => i.product);
  const products = await Product.find({
    _id: { $in: productIds },
    status: "active",
  }).lean();

  const productMap = new Map(products.map((p) => [String(p._id), p]));

  const items: CartLineItem[] = [];
  let subtotal = 0;
  let itemCount = 0;

  for (const item of cart.items) {
    const product = productMap.get(String(item.product));
    if (!product) continue;

    const primaryImage =
      product.images.find((img) => img.isPrimary) ?? product.images[0];

    const lineTotal = product.price * item.quantity;
    subtotal += lineTotal;
    itemCount += item.quantity;

    items.push({
      productId: String(product._id),
      name: product.name,
      slug: product.slug,
      image: primaryImage?.url ?? "",
      price: product.price,
      quantity: item.quantity,
      stock: product.stock,
    });
  }

  const { discount, code } = await calculateCouponDiscount(
    cart.couponCode,
    subtotal
  );

  return {
    items,
    subtotal,
    itemCount,
    couponCode: code ?? cart.couponCode,
    couponDiscount: discount,
    total: Math.max(0, subtotal - discount),
  };
}

export async function mergeGuestCartOnLogin(userId: string) {
  await connectDB();
  const cookieStore = await cookies();
  const sessionId = cookieStore.get(CART_COOKIE)?.value;
  if (!sessionId) return;

  const [guestCart, userCart] = await Promise.all([
    Cart.findOne({ sessionId }),
    Cart.findOne({ user: userId }),
  ]);

  if (!guestCart || guestCart.items.length === 0) return;

  let cart = userCart;
  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  }

  for (const guestItem of guestCart.items) {
    const existing = cart.items.find(
      (i) => String(i.product) === String(guestItem.product)
    );
    if (existing) {
      existing.quantity += guestItem.quantity;
    } else {
      cart.items.push(guestItem);
    }
  }

  await cart.save();
  await Cart.deleteOne({ _id: guestCart._id });
  cookieStore.delete(CART_COOKIE);
}
