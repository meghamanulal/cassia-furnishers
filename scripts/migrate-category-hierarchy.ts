/**
 * Migrate flat categories to parent/subcategory hierarchy.
 *
 * Run: npm run migrate:categories
 */

import "./load-env";
import {
  defaultSubcategorySlugSuffix,
  migrationSubcategoryAssignments,
} from "../src/config/categories";

async function main() {
  const { connectDB, disconnectDB } = await import("../src/lib/db/mongodb");
  const Category = (await import("../src/models/category.model")).default;
  const Product = (await import("../src/models/product.model")).default;

  if (!process.env.MONGODB_URI) {
    console.error("❌ MONGODB_URI is not set in .env.local");
    process.exit(1);
  }

  await connectDB();

  console.log("🔄 Migrating category hierarchy...\n");

  try {
    const legacyParent = await Category.collection.findOne({ parent: { $exists: true } });
    if (legacyParent) {
      await Category.collection.updateMany(
        { parent: { $exists: true } },
        [{ $set: { parentCategory: "$parent" } }]
      );
      await Category.collection.updateMany({}, { $unset: { parent: "" } });
      console.log("  ✅ Migrated legacy parent field to parentCategory");
    }
  } catch {
    // Collection may not have legacy field — safe to continue.
  }

  async function ensureParent(name: string, slug: string, sortOrder: number) {
    let parent = await Category.findOne({ slug });
    if (!parent) {
      parent = await Category.create({
        name,
        slug,
        description: `Explore our ${name.toLowerCase()} collection.`,
        isActive: true,
        sortOrder,
        productCount: 0,
        parentCategory: null,
      });
      console.log(`  ✅ Created parent: ${name}`);
    } else if (parent.parentCategory) {
      parent.parentCategory = null;
      await parent.save();
      console.log(`  ↪ Promoted to parent: ${name}`);
    } else {
      console.log(`  ⏭  Parent exists: ${name}`);
    }
    return parent;
  }

  async function ensureDefaultSubcategory(parent: { _id: unknown; name: string; slug: string }) {
    const slug = `${parent.slug}${defaultSubcategorySlugSuffix}`;
    let subcategory = await Category.findOne({ slug });
    if (!subcategory) {
      subcategory = await Category.create({
        name: `All ${parent.name}`,
        slug,
        description: `All ${parent.name.toLowerCase()} products.`,
        isActive: true,
        sortOrder: 0,
        productCount: 0,
        parentCategory: parent._id,
      });
      console.log(`  ✅ Created default subcategory: ${subcategory.name}`);
    }
    return subcategory;
  }

  const tablesParent = await ensureParent("Tables", "tables", 2);

  for (const [childSlug, parentSlug] of Object.entries(
    migrationSubcategoryAssignments
  )) {
    const child = await Category.findOne({ slug: childSlug });
    const parent =
      parentSlug === "tables"
        ? tablesParent
        : await Category.findOne({ slug: parentSlug });

    if (!child || !parent) {
      console.log(`  ⚠  Skipped assignment ${childSlug} -> ${parentSlug}`);
      continue;
    }

    child.parentCategory = parent._id;
    await child.save();
    console.log(`  ✅ Assigned ${child.name} -> ${parent.name}`);
  }

  const parents = await Category.find({ parentCategory: null }).lean();
  for (const parent of parents) {
    const childCount = await Category.countDocuments({
      parentCategory: parent._id,
    });
    if (childCount > 0) continue;
    await ensureDefaultSubcategory(parent);
  }

  const chairsParent = await Category.findOne({ slug: "chairs", parentCategory: null });
  if (chairsParent) {
    let livingChairs = await Category.findOne({ slug: "living-chairs" });
    if (!livingChairs) {
      livingChairs = await Category.create({
        name: "Living Chairs",
        slug: "living-chairs",
        description: "Chairs for living spaces and general seating.",
        isActive: true,
        sortOrder: 0,
        productCount: 0,
        parentCategory: chairsParent._id,
      });
      console.log("  ✅ Created subcategory: Living Chairs");
    }

    const moved = await Product.updateMany(
      {
        $or: [
          { category: chairsParent._id },
          { subcategory: chairsParent._id },
        ],
      },
      {
        $set: {
          parentCategory: chairsParent._id,
          parentCategorySlug: chairsParent.slug,
          subcategory: livingChairs._id,
          category: livingChairs._id,
          categorySlug: livingChairs.slug,
        },
      }
    );
    if (moved.modifiedCount > 0) {
      console.log(`  ✅ Moved ${moved.modifiedCount} chair products to Living Chairs`);
    }
  }

  const products = await Product.find().lean();
  let updatedProducts = 0;

  for (const product of products) {
    const currentCategoryId = product.subcategory ?? product.category;
    let subcategory = await Category.findById(currentCategoryId);
    if (!subcategory) continue;

    if (!subcategory.parentCategory) {
      const defaultChild = await ensureDefaultSubcategory(subcategory);
      if (String(currentCategoryId) === String(subcategory._id)) {
        subcategory = defaultChild;
      } else {
        subcategory = await Category.findById(currentCategoryId);
      }
    }

    if (!subcategory?.parentCategory) continue;

    const parentCategory = await Category.findById(subcategory.parentCategory);
    if (!parentCategory) continue;

    await Product.updateOne(
      { _id: product._id },
      {
        $set: {
          parentCategory: parentCategory._id,
          parentCategorySlug: parentCategory.slug,
          subcategory: subcategory._id,
          category: subcategory._id,
          categorySlug: subcategory.slug,
        },
      }
    );
    updatedProducts++;
  }

  const subcategories = await Category.find({
    parentCategory: { $ne: null },
  }).lean();

  for (const subcategory of subcategories) {
    const count = await Product.countDocuments({ subcategory: subcategory._id });
    await Category.updateOne(
      { _id: subcategory._id },
      { $set: { productCount: count } }
    );
  }

  await Category.updateMany({ parentCategory: null }, { $set: { productCount: 0 } });

  console.log(`\n✨ Done — updated ${updatedProducts} products`);
  await disconnectDB();
}

main().catch((error) => {
  console.error("❌ Migration failed:", error);
  process.exit(1);
});
