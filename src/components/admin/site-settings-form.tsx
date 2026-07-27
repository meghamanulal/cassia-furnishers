"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { updateSiteSettings } from "@/actions/admin/site-settings";
import type { AdminActionResult } from "@/actions/admin/products";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { DEFAULT_HOMEPAGE_HERO_IMAGE } from "@/config/hero";

interface SiteSettingsFormProps {
  homepageHeroImage: string;
}

export function SiteSettingsForm({ homepageHeroImage }: SiteSettingsFormProps) {
  const router = useRouter();

  const [, formAction, isPending] = useActionState(
    async (prev: AdminActionResult, formData: FormData) => {
      const result = await updateSiteSettings(formData);
      if (result.success) {
        toast.success(result.message);
        router.refresh();
      } else {
        toast.error(result.message);
      }
      return result;
    },
    { success: false }
  );

  return (
    <form action={formAction} className="mx-auto max-w-2xl space-y-8">
      <div className="space-y-4 rounded-xl border p-6">
        <div>
          <h2 className="font-heading text-xl font-light">Homepage Hero Image</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            The hero banner is independent of products. Use a file in{" "}
            <code className="text-xs">/public</code> (e.g.{" "}
            <code className="text-xs">{DEFAULT_HOMEPAGE_HERO_IMAGE}</code>) or an
            HTTPS image URL.
          </p>
        </div>

        <div>
          <Label htmlFor="homepageHeroImage">Image path or URL</Label>
          <Input
            id="homepageHeroImage"
            name="homepageHeroImage"
            defaultValue={homepageHeroImage}
            placeholder={DEFAULT_HOMEPAGE_HERO_IMAGE}
            required
          />
        </div>

        <div className="relative aspect-[21/9] overflow-hidden rounded-lg bg-muted">
          <Image
            src={homepageHeroImage}
            alt="Homepage hero preview"
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 672px"
            unoptimized={homepageHeroImage.startsWith("https://")}
          />
        </div>
      </div>

      <Button type="submit" disabled={isPending}>
        {isPending ? "Saving…" : "Save Settings"}
      </Button>
    </form>
  );
}
