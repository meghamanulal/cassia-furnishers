/** Parent category slugs shown on the homepage Collections section. */
export const homepageFeaturedCategories = [
  "chairs",
  "tables",
  "beds",
  "sofas",
  "wardrobes",
  "tv-units",
] as const;

export type HomepageFeaturedCategorySlug =
  (typeof homepageFeaturedCategories)[number];

/** Subcategories assigned to parents during migration / seed. */
export const categoryChildrenByParent: Record<string, readonly string[]> = {
  tables: [
    "dining-tables",
    "coffee-tables",
    "study-tables",
    "supreme-plastic-table",
  ],
  chairs: ["office-chairs", "living-chairs"],
};

/** Existing flat categories that become subcategories of a new parent. */
export const migrationSubcategoryAssignments: Record<string, string> = {
  "dining-tables": "tables",
  "coffee-tables": "tables",
  "study-tables": "tables",
  "supreme-plastic-table": "tables",
  "office-chairs": "chairs",
};

/** Slug suffix for default subcategory when a parent has direct product assignments. */
export const defaultSubcategorySlugSuffix = "-all";
