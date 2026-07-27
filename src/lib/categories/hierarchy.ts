import type { CategoryListItem, CategoryTreeItem } from "@/types/product";

export function isParentCategory(
  category: Pick<CategoryListItem, "parentCategory">
): boolean {
  return !category.parentCategory;
}

export function isSubcategory(
  category: Pick<CategoryListItem, "parentCategory">
): boolean {
  return Boolean(category.parentCategory);
}

export function buildCategoryTree(
  categories: CategoryListItem[]
): CategoryTreeItem[] {
  const parents = categories
    .filter((category) => isParentCategory(category))
    .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));

  const childrenByParent = new Map<string, CategoryListItem[]>();

  for (const category of categories) {
    if (!category.parentCategory) continue;
    const siblings = childrenByParent.get(category.parentCategory) ?? [];
    siblings.push(category);
    childrenByParent.set(category.parentCategory, siblings);
  }

  return parents.map((parent) => {
    const children = (childrenByParent.get(parent._id) ?? []).sort(
      (a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name)
    );
    const childProductCount = children.reduce(
      (sum, child) => sum + child.productCount,
      0
    );

    return {
      ...parent,
      productCount: childProductCount || parent.productCount,
      children,
    };
  });
}

export function flattenCategoryTree(tree: CategoryTreeItem[]): CategoryListItem[] {
  return tree.flatMap((parent) => [parent, ...parent.children]);
}

export function getChildSlugsForParent(
  parentSlug: string,
  categories: CategoryListItem[]
): string[] {
  const parent = categories.find((category) => category.slug === parentSlug);
  if (!parent) return [];

  return categories
    .filter((category) => category.parentCategory === parent._id)
    .map((category) => category.slug);
}
