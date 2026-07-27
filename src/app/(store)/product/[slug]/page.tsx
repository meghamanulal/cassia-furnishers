import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import {
  getProductBySlug,
  getRelatedProducts,
} from "@/lib/search/products";
import { isProductWishlisted } from "@/actions/wishlist";
import { ProductGallery } from "@/components/store/product-gallery";
import { WhatsAppEnquiryButton } from "@/components/store/whatsapp-enquiry-button";
import { WishlistButton } from "@/components/store/wishlist-button";
import { ProductGrid } from "@/components/store/product-grid";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { siteConfig } from "@/config/site";
import { JsonLdScript } from "@/components/seo/json-ld-script";
import {
  productJsonLd,
  breadcrumbJsonLd,
} from "@/lib/seo/json-ld";
import { createPageMetadata } from "@/lib/seo/metadata";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product" };
  return createPageMetadata({
    title: product.name,
    description: product.shortDescription ?? product.description,
    path: `/product/${product.slug}`,
    image: product.images[0]?.url,
  });
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const [related, wishlisted] = await Promise.all([
    getRelatedProducts(product.categorySlug, product.slug),
    isProductWishlisted(product._id),
  ]);

  const breadcrumbs = [
    { name: "Shop", url: `${siteConfig.url}/shop` },
    ...(product.categoryName
      ? [
          {
            name: product.categoryName,
            url: `${siteConfig.url}/shop/${product.categorySlug}`,
          },
        ]
      : []),
    {
      name: product.name,
      url: `${siteConfig.url}/product/${product.slug}`,
    },
  ];

  return (
    <>
      <JsonLdScript
        data={[productJsonLd(product), breadcrumbJsonLd(breadcrumbs)]}
      />
      <div className="mx-auto max-w-7xl px-6 py-12">
        <nav className="mb-8 text-sm text-muted-foreground">
          <Link href="/shop" className="hover:text-foreground">
            Shop
          </Link>
          {product.categoryName && (
            <>
              <span className="mx-2">/</span>
              <Link
                href={`/shop/${product.categorySlug}`}
                className="hover:text-foreground"
              >
                {product.categoryName}
              </Link>
            </>
          )}
          <span className="mx-2">/</span>
          <span className="text-foreground">{product.name}</span>
        </nav>

        <div className="grid gap-12 lg:grid-cols-2">
          <ProductGallery images={product.images} productName={product.name} />

          <div className="space-y-6">
            {product.categoryName && (
              <p className="text-xs tracking-widest text-muted-foreground uppercase">
                {product.categoryName}
              </p>
            )}
            <h1 className="font-heading text-4xl font-light tracking-tight">
              {product.name}
            </h1>

            {product.rating.count > 0 && (
              <p className="text-sm text-muted-foreground">
                ★ {product.rating.average.toFixed(1)} ({product.rating.count}{" "}
                reviews)
              </p>
            )}

            {product.shortDescription && (
              <p className="leading-relaxed text-muted-foreground">
                {product.shortDescription}
              </p>
            )}

            <div className="flex flex-wrap gap-2">
              {product.materials.map((m) => (
                <Badge key={m} variant="secondary">
                  {m}
                </Badge>
              ))}
            </div>

            <div className="flex items-start gap-3">
              <WhatsAppEnquiryButton
                productName={product.name}
                productSlug={product.slug}
                className="flex-1"
              />
              <WishlistButton
                productId={product._id}
                initialWishlisted={wishlisted}
              />
            </div>
          </div>
        </div>

        {product.description && (
          <>
            <Separator className="my-16" />
            <div className="max-w-3xl">
              <h2 className="font-heading text-2xl font-light">Description</h2>
              <p className="mt-4 leading-relaxed text-muted-foreground">
                {product.description}
              </p>
            </div>
          </>
        )}

        {(product.size ||
          product.dimensions?.width ||
          product.dimensions?.height ||
          product.dimensions?.depth) && (
          <>
            <Separator className="my-16" />
            <div className="max-w-3xl">
              <h2 className="font-heading text-2xl font-light">
                Size &amp; Dimensions
              </h2>
              <dl className="mt-6 grid gap-4 sm:grid-cols-2">
                {product.size && (
                  <div className="border-b pb-3">
                    <dt className="text-sm text-muted-foreground">Size</dt>
                    <dd className="mt-1 font-medium">{product.size}</dd>
                  </div>
                )}
                {(product.dimensions?.width ||
                  product.dimensions?.height ||
                  product.dimensions?.depth) && (
                  <div className="border-b pb-3 sm:col-span-2">
                    <dt className="text-sm text-muted-foreground">Dimensions</dt>
                    <dd className="mt-1 font-medium">
                      {[
                        product.dimensions?.width != null &&
                          `W ${product.dimensions.width}`,
                        product.dimensions?.height != null &&
                          `H ${product.dimensions.height}`,
                        product.dimensions?.depth != null &&
                          `D ${product.dimensions.depth}`,
                      ]
                        .filter(Boolean)
                        .join(" × ")}{" "}
                      {product.dimensions?.unit ?? "cm"}
                    </dd>
                  </div>
                )}
              </dl>
            </div>
          </>
        )}

        {product.specifications.length > 0 && (
          <>
            <Separator className="my-16" />
            <div>
              <h2 className="font-heading text-2xl font-light">
                Specifications
              </h2>
              <dl className="mt-6 grid gap-4 sm:grid-cols-2">
                {product.specifications.map((spec) => (
                  <div key={spec.key} className="border-b pb-3">
                    <dt className="text-sm text-muted-foreground">{spec.key}</dt>
                    <dd className="mt-1 font-medium">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </>
        )}

        {related.length > 0 && (
          <>
            <Separator className="my-16" />
            <div>
              <h2 className="font-heading text-2xl font-light">
                You May Also Like
              </h2>
              <div className="mt-8">
                <ProductGrid products={related} />
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}
