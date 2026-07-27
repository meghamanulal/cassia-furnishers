import type { Metadata } from "next";
import { Mail, Phone, MapPin, Clock } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { ContactForm } from "@/components/store/contact-form";
import { createPageMetadata } from "@/lib/seo/metadata";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = createPageMetadata({
  title: "Contact Us",
  description: `Get in touch with ${siteConfig.name}. Visit our showroom or send us a message.`,
  path: "/contact",
});

const contactInfo = [
  {
    icon: Mail,
    label: "Email",
    value: siteConfig.contact.email,
    href: `mailto:${siteConfig.contact.email}`,
  },
  {
    icon: Phone,
    label: "Phone",
    value: siteConfig.contact.phone,
    href: `tel:${siteConfig.contact.phone.replace(/\s/g, "")}`,
  },
  {
    icon: MapPin,
    label: "Showroom",
    value: siteConfig.contact.address,
  },
  {
    icon: Clock,
    label: "Hours",
    value: "Mon – Sat, 10am – 7pm",
  },
];

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-16 md:py-24">
      <Reveal className="max-w-2xl">
        <p className="text-[0.65rem] font-medium tracking-[0.3em] text-gold uppercase">
          Get in Touch
        </p>
        <h1 className="mt-4 font-heading text-5xl font-light tracking-tight md:text-6xl">
          Contact Us
        </h1>
        <p className="mt-6 text-lg text-muted-foreground">
          Have a question about a product, custom order, or showroom visit?
          We&apos;d love to hear from you.
        </p>
      </Reveal>

      <div className="mt-16 grid gap-16 lg:grid-cols-[1fr_400px]">
        <Reveal delay={0.1}>
          <div className="rounded-2xl border bg-card p-8 premium-shadow md:p-10">
            <h2 className="font-heading text-2xl font-light">Send a message</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              We typically respond within one business day.
            </p>
            <div className="mt-8">
              <ContactForm />
            </div>
          </div>
        </Reveal>

        <div className="space-y-4">
          {contactInfo.map((item, i) => (
            <Reveal key={item.label} delay={0.15 + i * 0.08}>
              <div className="flex gap-4 rounded-2xl border bg-card p-6 premium-shadow transition-transform duration-300 hover:-translate-y-0.5">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-muted">
                  <item.icon className="size-4 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-[0.65rem] tracking-[0.2em] text-muted-foreground uppercase">
                    {item.label}
                  </p>
                  {item.href ? (
                    <a
                      href={item.href}
                      className="mt-1 block text-sm font-medium transition-colors hover:text-primary"
                    >
                      {item.value}
                    </a>
                  ) : (
                    <p className="mt-1 text-sm font-medium">{item.value}</p>
                  )}
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </div>
  );
}
