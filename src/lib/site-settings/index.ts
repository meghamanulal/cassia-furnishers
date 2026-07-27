import "server-only";

import { unstable_cache } from "next/cache";
import { connectDB } from "@/lib/db/mongodb";
import { isDbConfigured } from "@/config/env";
import { DEFAULT_HOMEPAGE_HERO_IMAGE } from "@/config/hero";
import SiteSettings from "@/models/site-settings.model";

async function fetchHomepageHeroImage(): Promise<string> {
  if (!isDbConfigured()) {
    return DEFAULT_HOMEPAGE_HERO_IMAGE;
  }

  try {
    await connectDB();
    const settings = await SiteSettings.findOne().select("homepageHeroImage").lean();

    return (
      settings?.homepageHeroImage?.trim() || DEFAULT_HOMEPAGE_HERO_IMAGE
    );
  } catch (error) {
    if (process.env.NODE_ENV === "development") {
      console.warn("fetchHomepageHeroImage: database unavailable", error);
    }
    return DEFAULT_HOMEPAGE_HERO_IMAGE;
  }
}

const getCachedHomepageHeroImage = unstable_cache(
  fetchHomepageHeroImage,
  ["homepage-hero-image"],
  { revalidate: 300, tags: ["site-settings"] }
);

export async function getHomepageHeroImage(): Promise<string> {
  if (!isDbConfigured()) {
    return DEFAULT_HOMEPAGE_HERO_IMAGE;
  }
  return getCachedHomepageHeroImage();
}

export async function getSiteSettings(): Promise<{
  homepageHeroImage: string;
}> {
  const homepageHeroImage = await getHomepageHeroImage();
  return { homepageHeroImage };
}
