import "./load-env";

async function main() {
  const { connectDB, disconnectDB } = await import("../src/lib/db/mongodb");
  const Category = (await import("../src/models/category.model")).default;
  const Product = (await import("../src/models/product.model")).default;

  await connectDB();

  const slug = process.argv[2] ?? "supreme-plastic-chair";
  const category = await Category.findOne({ slug }).lean();

  if (!category) {
    console.log("Category not found:", slug);
    await disconnectDB();
    return;
  }

  console.log("Category:", {
    name: category.name,
    slug: category.slug,
    productCount: category.productCount,
    parentCategory: category.parentCategory,
  });

  const counts = {
    byCategorySlug: await Product.countDocuments({ categorySlug: slug }),
    byCategorySlugActive: await Product.countDocuments({
      categorySlug: slug,
      status: "active",
    }),
    bySubcategory: await Product.countDocuments({ subcategory: category._id }),
    bySubcategoryActive: await Product.countDocuments({
      subcategory: category._id,
      status: "active",
    }),
    byCategoryRef: await Product.countDocuments({ category: category._id }),
  };

  console.log("Product counts:", counts);

  const samples = await Product.find({
    $or: [{ subcategory: category._id }, { category: category._id }],
  })
    .limit(3)
    .select("name slug categorySlug status subcategory category")
    .lean();

  console.log("Samples:", samples);

  const slugMismatch = await Product.countDocuments({
    subcategory: category._id,
    categorySlug: { $ne: slug },
  });
  console.log("Subcategory match but slug mismatch:", slugMismatch);

  await disconnectDB();
}

main().catch(console.error);
