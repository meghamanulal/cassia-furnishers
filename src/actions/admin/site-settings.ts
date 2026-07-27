"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { connectDB } from "@/lib/db/mongodb";
import { requireAdmin } from "@/lib/admin/require-admin";
import { DEFAULT_HOMEPAGE_HERO_IMAGE } from "@/config/hero";
import SiteSettings from "@/models/site-settings.model";
import type { AdminActionResult } from "@/actions/admin/products";

const heroImageSchema = z
  .string()
  .min(1, "Hero image path is required")
  .refine(
    (value) => value.startsWith("/") || value.startsWith("https://"),
    "Use a public path (e.g. /hero/cassia-hero.jpg) or HTTPS URL"
  );

export async function getAdminSiteSettings() {
  await requireAdmin();
  await connectDB();

  const settings = await SiteSettings.findOne().lean();

  return {
    homepageHeroImage:
      settings?.homepageHeroImage?.trim() || DEFAULT_HOMEPAGE_HERO_IMAGE,
  };
}

export async function updateSiteSettings(
  formData: FormData
): Promise<AdminActionResult> {
  await requireAdmin();

  const parsed = heroImageSchema.safeParse(
    String(formData.get("homepageHeroImage") ?? "").trim()
  );

  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.flatten().formErrors[0] ?? "Invalid hero image",
    };
  }

  try {
    await connectDB();
    await SiteSettings.findOneAndUpdate(
      {},
      { $set: { homepageHeroImage: parsed.data } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    revalidatePath("/");
    revalidatePath("/admin/settings");
    revalidateTag("site-settings", "max");

    return { success: true, message: "Site settings saved" };
  } catch (error) {
    console.error("[updateSiteSettings] error:", error);
    return { success: false, message: "Failed to save site settings" };
  }
}
