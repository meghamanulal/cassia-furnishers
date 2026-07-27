"use server";

import bcrypt from "bcryptjs";
import { headers } from "next/headers";
import { connectDB } from "@/lib/db/mongodb";
import { registerRateLimiter } from "@/lib/auth/rate-limit";
import { registerSchema } from "@/lib/validations/auth";
import User from "@/models/user.model";
import Cart from "@/models/cart.model";
import Wishlist from "@/models/wishlist.model";

export type RegisterState = {
  success: boolean;
  message?: string;
  errors?: Record<string, string[]>;
};

export async function registerUser(
  _prevState: RegisterState,
  formData: FormData
): Promise<RegisterState> {
  const headersList = await headers();
  const ip =
    headersList.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";

  const { success: allowed } = registerRateLimiter.check(`register:${ip}`);
  if (!allowed) {
    return {
      success: false,
      message:
        "Too many registration attempts. Please try again in an hour.",
    };
  }

  const raw = {
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  };

  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      success: false,
      errors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  try {
    await connectDB();

    const existing = await User.findOne({ email: parsed.data.email });
    if (existing) {
      return {
        success: false,
        message: "An account with this email already exists.",
      };
    }

    const hashedPassword = await bcrypt.hash(parsed.data.password, 12);

    const user = await User.create({
      name: parsed.data.name,
      email: parsed.data.email,
      password: hashedPassword,
      role: "customer",
    });

    await Promise.all([
      Cart.create({ user: user._id, items: [] }),
      Wishlist.create({ user: user._id, items: [] }),
    ]);

    return {
      success: true,
      message: "Account created successfully. You can now sign in.",
    };
  } catch (error) {
    console.error("Registration error:", error);
    return {
      success: false,
      message: "Something went wrong. Please try again.",
    };
  }
}
