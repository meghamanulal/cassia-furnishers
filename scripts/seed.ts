/**
 * Seed Cassia Furnishers database:
 * - Default furniture categories
 * - Admin user (from env)
 *
 * Run: npm run seed
 * Requires MONGODB_URI in .env.local
 */

import "./load-env";
import bcrypt from "bcryptjs";

async function main() {
  const { connectDB, disconnectDB } = await import("../src/lib/db/mongodb");
  const Category = (await import("../src/models/category.model")).default;
  const User = (await import("../src/models/user.model")).default;
  const Cart = (await import("../src/models/cart.model")).default;
  const Wishlist = (await import("../src/models/wishlist.model")).default;
  const { siteConfig } = await import("../src/config/site");
  const { generateCategorySlug } = await import("../src/lib/utils/slug");

  async function seedCategories() {
    let created = 0;
    let skipped = 0;

    for (let i = 0; i < siteConfig.defaultCategories.length; i++) {
      const name = siteConfig.defaultCategories[i];
      const slug = generateCategorySlug(name);

      const existing = await Category.findOne({ slug });
      if (existing) {
        console.log(`  ⏭  Category: ${name}`);
        skipped++;
        continue;
      }

      await Category.create({
        name,
        slug,
        description: `Explore our premium ${name.toLowerCase()} collection.`,
        isActive: true,
        sortOrder: i,
        productCount: 0,
      });

      console.log(`  ✅ Category: ${name}`);
      created++;
    }

    return { created, skipped };
  }

  async function seedAdmin() {
    const email =
      process.env.SEED_ADMIN_EMAIL ?? "admin@cassiafurnishers.com";
    const password = process.env.SEED_ADMIN_PASSWORD;
    const name = process.env.SEED_ADMIN_NAME ?? "Cassia Admin";

    if (!password) {
      console.log("\n  ⚠  Skipping admin user — set SEED_ADMIN_PASSWORD in .env.local");
      return { created: false };
    }

    const existing = await User.findOne({ email });
    if (existing) {
      console.log(`  ⏭  Admin: ${email}`);
      return { created: false };
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const admin = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "admin",
      emailVerified: new Date(),
    });

    await Promise.all([
      Cart.create({ user: admin._id, items: [] }),
      Wishlist.create({ user: admin._id, items: [] }),
    ]);

    console.log(`  ✅ Admin: ${email}`);
    return { created: true };
  }

  console.log("🌱 Seeding Cassia Furnishers...\n");

  if (!process.env.MONGODB_URI) {
    console.error("❌ MONGODB_URI is not set in .env.local");
    process.exit(1);
  }

  await connectDB();

  console.log("Categories:");
  const categories = await seedCategories();

  console.log("\nAdmin user:");
  const admin = await seedAdmin();

  console.log(
    `\n✨ Done — ${categories.created} categories created, admin ${admin.created ? "created" : "skipped/exists"}`
  );

  await disconnectDB();
}

main().catch((error) => {
  console.error("❌ Seed failed:", error);
  process.exit(1);
});
