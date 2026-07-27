import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeader } from "@/components/store/section-header";
import { Button } from "@/components/ui/button";
import { createPageMetadata } from "@/lib/seo/metadata";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = createPageMetadata({
  title: "About Us",
  description: `Learn about ${siteConfig.name} — our story, craftsmanship, and design philosophy.`,
  path: "/about",
});

const values = [
  {
    title: "Craftsmanship",
    description:
      "Every piece is built by skilled artisans using time-honoured techniques and premium materials.",
  },
  {
    title: "Sustainability",
    description:
      "We source responsibly and design furniture meant to last generations, not seasons.",
  },
  {
    title: "Timeless Design",
    description:
      "Our collections balance contemporary aesthetics with enduring forms that never feel dated.",
  },
];

export default function AboutPage() {
  return (
    <div className="overflow-hidden">
      <section className="relative flex min-h-[50vh] items-end bg-cream">
        <div className="absolute inset-0">
          <Image
            src="/about/cassia-about.png"
            alt="Cassia Furnishers living space"
            fill
            className="object-cover opacity-30"
            priority
          />
        </div>
        <div className="relative mx-auto w-full max-w-7xl px-6 py-20">
          <Reveal>
            <p className="text-[0.65rem] font-medium tracking-[0.3em] text-gold uppercase">
              Our Story
            </p>
            <h1 className="mt-4 max-w-3xl font-heading text-5xl font-light leading-tight md:text-6xl">
              Where craftsmanship meets contemporary living
            </h1>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-24">
        <div className="grid items-center gap-16 lg:grid-cols-2">
          <Reveal>
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl premium-shadow-lg">
              <Image
                src="/about/cassia-about.png"
                alt="Cassia furniture in a modern living space"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </div>
          </Reveal>
          <Reveal delay={0.15}>
            <p className="text-balance leading-relaxed text-muted-foreground md:text-lg">
              {siteConfig.name} was founded with a simple belief: furniture should
              be as beautiful as it is functional. From our design studio in Mumbai,
              we partner with master craftspeople across India to create pieces that
              honour tradition while embracing modern living.
            </p>
            <p className="mt-6 text-balance leading-relaxed text-muted-foreground md:text-lg">
              Each collection is thoughtfully curated — from sculptural lounge chairs
              to heirloom-quality dining tables — designed to be lived with, loved,
              and passed down through generations.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="border-y bg-muted/40 px-6 py-24">
        <div className="mx-auto max-w-7xl">
          <SectionHeader
            label="Philosophy"
            title="What we stand for"
            description="Three principles guide everything we create."
          />
          <div className="mt-16 grid gap-8 md:grid-cols-3">
            {values.map((value, i) => (
              <Reveal key={value.title} delay={i * 0.1}>
                <div className="rounded-2xl border bg-card p-8 premium-shadow transition-transform duration-500 hover:-translate-y-1">
                  <span className="font-heading text-4xl font-light text-gold/60">
                    0{i + 1}
                  </span>
                  <h3 className="mt-4 font-heading text-2xl font-light">
                    {value.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {value.description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-24 text-center">
        <Reveal>
          <h2 className="font-heading text-3xl font-light md:text-4xl">
            Ready to furnish your space?
          </h2>
          <p className="mx-auto mt-4 max-w-md text-muted-foreground">
            Explore our collections or get in touch with our design team.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Button
              render={<Link href="/shop" />}
              size="lg"
              className="tracking-wide uppercase"
              nativeButton={false}
            >
              Shop Collection
            </Button>
            <Button
              render={<Link href="/contact" />}
              variant="outline"
              size="lg"
              className="tracking-wide uppercase"
              nativeButton={false}
            >
              Contact Us
            </Button>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
