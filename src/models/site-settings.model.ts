import mongoose, { Schema, type Document, type Model } from "mongoose";
import { DEFAULT_HOMEPAGE_HERO_IMAGE } from "@/config/hero";

export interface ISiteSettings extends Document {
  homepageHeroImage: string;
  updatedAt: Date;
  createdAt: Date;
}

const siteSettingsSchema = new Schema<ISiteSettings>(
  {
    homepageHeroImage: {
      type: String,
      default: DEFAULT_HOMEPAGE_HERO_IMAGE,
      trim: true,
    },
  },
  { timestamps: true }
);

const SiteSettings: Model<ISiteSettings> =
  mongoose.models.SiteSettings ??
  mongoose.model<ISiteSettings>("SiteSettings", siteSettingsSchema);

export default SiteSettings;
