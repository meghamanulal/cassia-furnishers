import Razorpay from "razorpay";
import crypto from "crypto";
import { env, isRazorpayConfigured } from "@/config/env";

export function getRazorpayInstance(): Razorpay {
  if (!isRazorpayConfigured()) {
    throw new Error("Razorpay is not configured. Add keys to .env.local");
  }

  return new Razorpay({
    key_id: env.RAZORPAY_KEY_ID!,
    key_secret: env.RAZORPAY_KEY_SECRET!,
  });
}

export async function createRazorpayOrder(params: {
  amount: number;
  orderNumber: string;
  notes?: Record<string, string>;
}) {
  const razorpay = getRazorpayInstance();

  return razorpay.orders.create({
    amount: Math.round(params.amount * 100),
    currency: "INR",
    receipt: params.orderNumber,
    notes: params.notes,
  });
}

export function verifyRazorpaySignature(
  razorpayOrderId: string,
  razorpayPaymentId: string,
  razorpaySignature: string
): boolean {
  const secret = env.RAZORPAY_KEY_SECRET;
  if (!secret) return false;

  const body = `${razorpayOrderId}|${razorpayPaymentId}`;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(body)
    .digest("hex");

  if (expected.length !== razorpaySignature.length) {
    return false;
  }

  return crypto.timingSafeEqual(
    Buffer.from(expected, "utf8"),
    Buffer.from(razorpaySignature, "utf8")
  );
}

export function getRazorpayKeyId(): string | undefined {
  return env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? env.RAZORPAY_KEY_ID;
}
