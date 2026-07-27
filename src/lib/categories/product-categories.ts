import "server-only";

import Category from "@/models/category.model";
import type { Types } from "mongoose";

export type ResolvedProductCategories = {
  parentCategory: {
    _id: Types.ObjectId;
    name: string;
    slug: string;
  };
  subcategory: {
    _id: Types.ObjectId;
    name: string;
    slug: string;
  };
};

export async function resolveProductCategories(
  subcategoryId: string
): Promise<ResolvedProductCategories | null> {
  const subcategory = await Category.findById(subcategoryId).lean();
  if (!subcategory?.parentCategory) {
    return null;
  }

  const parentCategory = await Category.findById(subcategory.parentCategory).lean();
  if (!parentCategory) {
    return null;
  }

  return {
    parentCategory: {
      _id: parentCategory._id,
      name: parentCategory.name,
      slug: parentCategory.slug,
    },
    subcategory: {
      _id: subcategory._id,
      name: subcategory.name,
      slug: subcategory.slug,
    },
  };
}
