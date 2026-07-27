/**
 * Seed sample products for development/demo.
 * Run: npm run seed:products
 */

import "./load-env";

const UNSPLASH = (id: string, w = 800) =>
  `https://images.unsplash.com/${id}?w=${w}&q=80&auto=format&fit=crop`;

interface SeedProduct {
  name: string;
  category: string;
  price: number;
  compareAtPrice?: number;
  image: string;
  description: string;
  materials: string[];
  colors: string[];
  flags?: { featured?: boolean; newArrival?: boolean; bestSeller?: boolean; trending?: boolean };
  stock?: number;
}

const products: SeedProduct[] = [
  { name: "Oslo Lounge Chair", category: "Chairs", price: 24999, compareAtPrice: 29999, image: UNSPLASH("photo-1506439773649-6e0eb8cfb237"), description: "A sculptural lounge chair with solid oak frame and premium linen upholstery. Designed for comfort and timeless elegance.", materials: ["Oak", "Linen"], colors: ["Natural", "Charcoal"], flags: { featured: true, bestSeller: true }, stock: 24 },
  { name: "Arc Velvet Armchair", category: "Chairs", price: 18999, image: UNSPLASH("photo-1586023492125-27b2c045efd7"), description: "Curved silhouette armchair in rich velvet with brushed brass legs.", materials: ["Velvet", "Brass"], colors: ["Emerald", "Blush"], flags: { newArrival: true }, stock: 18 },
  { name: "Minimal Dining Chair", category: "Chairs", price: 8999, image: UNSPLASH("photo-1598300042247-d088f8ab3a91"), description: "Clean-lined dining chair with woven cane back and solid ash wood.", materials: ["Ash Wood", "Cane"], colors: ["Walnut"], flags: { trending: true }, stock: 40 },
  { name: "King Platform Bed", category: "Beds", price: 64999, compareAtPrice: 74999, image: UNSPLASH("photo-1505693416388-ac5ce068fe85"), description: "Low-profile platform bed in walnut veneer with integrated headboard storage.", materials: ["Walnut Veneer"], colors: ["Walnut"], flags: { featured: true, bestSeller: true }, stock: 12 },
  { name: "Linen Upholstered Bed", category: "Beds", price: 52999, image: UNSPLASH("photo-1522771739844-6a9f6d5f14af"), description: "Upholstered bed frame with deep-button tufting and solid wood slats.", materials: ["Linen", "Pine"], colors: ["Ivory", "Slate"], flags: { newArrival: true }, stock: 15 },
  { name: "Modular Sectional Sofa", category: "Sofas", price: 89999, compareAtPrice: 99999, image: UNSPLASH("photo-1555041469-a586c61ea9bc"), description: "Configurable sectional sofa with removable covers and high-resilience foam.", materials: ["Performance Fabric", "Hardwood"], colors: ["Sand", "Forest"], flags: { featured: true, trending: true }, stock: 8 },
  { name: "Chesterfield Leather Sofa", category: "Sofas", price: 124999, image: UNSPLASH("photo-1493663284031-b7e3aefcae8e"), description: "Hand-tufted full-grain leather chesterfield with kiln-dried hardwood frame.", materials: ["Full-grain Leather", "Hardwood"], colors: ["Cognac", "Black"], flags: { bestSeller: true }, stock: 6 },
  { name: "Marble Dining Table", category: "Dining Tables", price: 78999, image: UNSPLASH("photo-1615066548834-69c216a79bb0"), description: "Italian marble top dining table with powder-coated steel base.", materials: ["Marble", "Steel"], colors: ["White Marble"], flags: { featured: true }, stock: 10 },
  { name: "Teak Extendable Table", category: "Dining Tables", price: 54999, image: UNSPLASH("photo-1617095089473-405f065f9059"), description: "Solid teak dining table with hidden extension leaf for 6–10 guests.", materials: ["Teak"], colors: ["Natural Teak"], flags: { newArrival: true }, stock: 14 },
  { name: "Round Coffee Table", category: "Coffee Tables", price: 22999, image: UNSPLASH("photo-1532372320572-cda25653a26d"), description: "Round coffee table in smoked glass and brushed bronze.", materials: ["Glass", "Bronze"], colors: ["Bronze"], flags: { trending: true }, stock: 22 },
  { name: "Nesting Coffee Tables", category: "Coffee Tables", price: 16999, image: UNSPLASH("photo-1581539256079-222350705327"), description: "Set of two nesting tables in solid mango wood with natural finish.", materials: ["Mango Wood"], colors: ["Natural"], stock: 30 },
  { name: "Ergonomic Office Chair", category: "Office Chairs", price: 32999, compareAtPrice: 38999, image: UNSPLASH("photo-1506439773649-6e0eb8cfb237"), description: "Fully adjustable ergonomic chair with lumbar support and breathable mesh.", materials: ["Mesh", "Aluminum"], colors: ["Graphite"], flags: { bestSeller: true }, stock: 35 },
  { name: "Executive Leather Chair", category: "Office Chairs", price: 45999, image: UNSPLASH("photo-1592078615290-033ee584e267"), description: "Executive office chair in top-grain leather with synchronized tilt.", materials: ["Leather", "Steel"], colors: ["Black", "Brown"], flags: { featured: true }, stock: 20 },
  { name: "Sliding Door Wardrobe", category: "Wardrobes", price: 67999, image: UNSPLASH("photo-1558618666-fcd25c85cd64"), description: "Floor-to-ceiling wardrobe with soft-close sliding doors and LED lighting.", materials: ["Engineered Wood", "Glass"], colors: ["White Oak"], flags: { newArrival: true }, stock: 9 },
  { name: "Floating TV Unit", category: "TV Units", price: 34999, image: UNSPLASH("photo-1598300042247-d088f8ab3a91"), description: "Wall-mounted TV console with cable management and ambient shelf lighting.", materials: ["Oak Veneer"], colors: ["Dark Oak"], flags: { trending: true }, stock: 16 },
  { name: "Open Bookshelf", category: "Bookshelves", price: 19999, image: UNSPLASH("photo-1598928506311-55f9c4f42c0b"), description: "Five-tier open bookshelf in solid sheesham with adjustable shelves.", materials: ["Sheesham"], colors: ["Honey"], stock: 28 },
  { name: "Executive Study Desk", category: "Study Tables", price: 38999, image: UNSPLASH("photo-1518455027359-f3f8164ba6bd"), description: "Spacious study desk with leather inlay top and concealed drawer unit.", materials: ["Walnut", "Leather"], colors: ["Walnut"], flags: { featured: true }, stock: 17 },
  { name: "Teak Outdoor Lounge", category: "Outdoor Furniture", price: 42999, image: UNSPLASH("photo-1600210492486-724fe5c67fb0"), description: "Weather-resistant teak outdoor lounge set with Sunbrella cushions.", materials: ["Teak", "Sunbrella"], colors: ["Natural", "Navy"], flags: { newArrival: true, trending: true }, stock: 11 },
];

function toSlug(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-");
}

async function main() {
  const { connectDB, disconnectDB } = await import("../src/lib/db/mongodb");
  const Category = (await import("../src/models/category.model")).default;
  const Product = (await import("../src/models/product.model")).default;
  const Coupon = (await import("../src/models/coupon.model")).default;
  const { generateCategorySlug } = await import("../src/lib/utils/slug");

  console.log("🛋️  Seeding products...\n");

  if (!process.env.MONGODB_URI) {
    console.error("❌ MONGODB_URI not set");
    process.exit(1);
  }

  await connectDB();

  let created = 0;
  let skipped = 0;

  for (const p of products) {
    const slug = toSlug(p.name);
    const existing = await Product.findOne({ slug });
    if (existing) {
      console.log(`  ⏭  ${p.name}`);
      skipped++;
      continue;
    }

    const categorySlug = generateCategorySlug(p.category);
    const category = await Category.findOne({ slug: categorySlug });
    if (!category) {
      console.log(`  ⚠  Skipping ${p.name} — category ${p.category} not found. Run npm run seed first.`);
      continue;
    }

    await Product.create({
      name: p.name,
      slug,
      description: p.description,
      shortDescription: p.description.slice(0, 120) + "…",
      category: category._id,
      categorySlug,
      images: [{
        url: p.image,
        publicId: `seed/${slug}`,
        alt: p.name,
        isPrimary: true,
        sortOrder: 0,
      }],
      price: p.price,
      compareAtPrice: p.compareAtPrice,
      stock: p.stock ?? 20,
      materials: p.materials,
      colors: p.colors,
      tags: [p.category.toLowerCase(), ...p.materials.map((m) => m.toLowerCase())],
      isFeatured: p.flags?.featured ?? false,
      isNewArrival: p.flags?.newArrival ?? false,
      isBestSeller: p.flags?.bestSeller ?? false,
      isTrending: p.flags?.trending ?? false,
      status: "active",
      specifications: [
        { key: "Material", value: p.materials.join(", ") },
        { key: "Color", value: p.colors.join(", ") },
      ],
      rating: { average: 4.2 + Math.random() * 0.7, count: Math.floor(Math.random() * 80) + 5 },
    });

    await Category.findByIdAndUpdate(category._id, { $inc: { productCount: 1 } });
    console.log(`  ✅ ${p.name}`);
    created++;
  }

  const couponExists = await Coupon.findOne({ code: "CASSIA10" });
  if (!couponExists) {
    await Coupon.create({
      code: "CASSIA10",
      type: "percentage",
      value: 10,
      minOrderAmount: 5000,
      maxDiscount: 10000,
      usageLimit: 1000,
      isActive: true,
      expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
    });
    console.log("\n  ✅ Coupon: CASSIA10 (10% off, min ₹5000)");
  }

  console.log(`\n✨ Done — ${created} products created, ${skipped} skipped`);
  await disconnectDB();
}

main().catch((e) => {
  console.error("❌ Seed failed:", e);
  process.exit(1);
});
