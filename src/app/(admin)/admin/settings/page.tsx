import type { Metadata } from "next";
import { getAdminSiteSettings } from "@/actions/admin/site-settings";
import { SiteSettingsForm } from "@/components/admin/site-settings-form";
import { adminMetadata } from "@/lib/seo/admin-metadata";

export const metadata: Metadata = adminMetadata(
  "Site Settings",
  "/admin/settings"
);

export default async function AdminSiteSettingsPage() {
  const settings = await getAdminSiteSettings();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-3xl font-light">Site Settings</h1>
        <p className="mt-2 text-muted-foreground">
          Manage global storefront content separate from products.
        </p>
      </div>
      <SiteSettingsForm homepageHeroImage={settings.homepageHeroImage} />
    </div>
  );
}
