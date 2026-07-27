import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  getHomepageProducts,
  getHomepageFeaturedCategories,
} from "@/lib/search/products";
import { getHomepageHeroImage } from "@/lib/site-settings";
import { DEFAULT_HOMEPAGE_HERO_IMAGE } from "@/config/hero";
import { HeroSection } from "@/components/store/hero-section";
import { ProductGrid } from "@/components/store/product-grid";
import { CategoryCard } from "@/components/store/category-card";
import { SectionHeader } from "@/components/store/section-header";
import { Reveal } from "@/components/motion/reveal";
import { JsonLdScript } from "@/components/seo/json-ld-script";
import { organizationJsonLd, websiteJsonLd } from "@/lib/seo/json-ld";
import { createPageMetadata } from "@/lib/seo/metadata";
import { Button } from "@/components/ui/button";
import { NewsletterForm } from "@/components/store/newsletter-form";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  ...createPageMetadata({
    title: siteConfig.tagline,
    description: siteConfig.description,
    path: "/",
  }),
  title: { absolute: `${siteConfig.name} — ${siteConfig.tagline}` },
};

export default async function HomePage() {
  const [{ featured, newArrivals, bestSellers }, categories, heroImage] =
    await Promise.all([
      getHomepageProducts(4),
      getHomepageFeaturedCategories(),
      getHomepageHeroImage(),
    ]);

  const resolvedHeroImage = heroImage || DEFAULT_HOMEPAGE_HERO_IMAGE;

  return (
    <>
      <JsonLdScript data={[organizationJsonLd(), websiteJsonLd()]} />
      <HeroSection tagline={siteConfig.tagline} heroImage={resolvedHeroImage} />

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-6 py-28">
        <SectionHeader
          label="Collections"
          title="Shop by Category"
          description="Curated furniture for every room in your home."
          href="/shop"
          linkText="View all"
        />
        <div className="mt-14 mx-auto grid w-full max-w-7xl grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {categories.slice(0, 6).map((cat, i) => (
            <CategoryCard key={cat._id} category={cat} index={i} />
          ))}
        </div>
      </section>

      {featured.length > 0 && (
        <section className="bg-muted/30 px-6 py-28">
          <div className="mx-auto max-w-7xl">
            <SectionHeader
              label="Curated"
              title="Featured"
              description="Handpicked pieces our design team loves."
              href="/shop?filter=featured"
            />
            <div className="mt-14">
              <ProductGrid products={featured} />
            </div>
          </div>
        </section>
      )}

      {newArrivals.length > 0 && (
        <section className="mx-auto max-w-7xl px-6 py-28">
          <SectionHeader
            label="Just In"
            title="New Arrivals"
            description="The latest additions to our collection."
            href="/shop?filter=new"
          />
          <div className="mt-14">
            <ProductGrid products={newArrivals} />
          </div>
        </section>
      )}

      {bestSellers.length > 0 && (
        <section className="bg-muted/30 px-6 py-28">
          <div className="mx-auto max-w-7xl">
            <SectionHeader
              label="Popular"
              title="Best Sellers"
              description="Customer favourites, tried and loved."
              href="/shop?filter=bestseller"
            />
            <div className="mt-14">
              <ProductGrid products={bestSellers} />
            </div>
          </div>
        </section>
      )}

      {/* Brand story */}
      <section className="mx-auto max-w-7xl px-6 py-28">
        <div className="grid items-center gap-16 lg:grid-cols-2">
          <Reveal>
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl premium-shadow-lg">
              <Image
                src="https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=800&q=80&auto=format&fit=crop"
                alt="Cassia workshop"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </div>
          </Reveal>
          <Reveal delay={0.15}>
            <p className="text-[0.65rem] font-medium tracking-[0.3em] text-gold uppercase">
              Our Story
            </p>
            <h2 className="mt-4 font-heading text-4xl font-light leading-tight md:text-5xl">
              Where craftsmanship meets contemporary design
            </h2>
            <p className="mt-6 leading-relaxed text-muted-foreground">
              At Cassia Furnishers, every piece tells a story. We partner with
              master craftspeople to create furniture that balances form and
              function — designed to be lived with, loved, and passed down.
            </p>
            <Button
              render={<Link href="/about" />}
              variant="outline"
              className="mt-8 tracking-wide uppercase"
              nativeButton={false}
            >
              Learn More
            </Button>
          </Reveal>
        </div>
      </section>

      {/* Newsletter */}
      <section className="mx-auto max-w-7xl px-6 py-28 text-center">
        <Reveal>
          <p className="text-[0.65rem] font-medium tracking-[0.3em] text-gold uppercase">
            Newsletter
          </p>
          <h2 className="mt-4 font-heading text-3xl font-light md:text-4xl">
            Stay Inspired
          </h2>
          <p className="mx-auto mt-4 max-w-md text-muted-foreground">
            Exclusive previews, design tips, and early access to new collections.
          </p>
          <NewsletterForm />
        </Reveal>
      </section>
    </>
  );
}
