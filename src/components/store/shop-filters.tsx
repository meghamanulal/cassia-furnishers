"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useCallback, useState } from "react";
import { PRODUCT_SORT_OPTIONS } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { CategoryListItem, CategoryTreeItem } from "@/types/product";

interface ShopFiltersProps {
  categories: CategoryListItem[] | CategoryTreeItem[];
  currentCategory?: string;
}

function isTree(
  categories: CategoryListItem[] | CategoryTreeItem[]
): categories is CategoryTreeItem[] {
  return categories.some((category) => "children" in category);
}

export function ShopFilters({ categories, currentCategory }: ShopFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const categoryFromPath =
    pathname.startsWith("/shop/") && pathname !== "/shop"
      ? pathname.replace(/^\/shop\//, "").split("/")[0]
      : undefined;

  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") ?? "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") ?? "");
  const inStock = searchParams.get("inStock") === "true";
  const sort = searchParams.get("sort") ?? "newest";

  const tree = isTree(categories)
    ? categories
    : categories
        .filter((category) => !category.parentCategory)
        .map((parent) => ({
          ...parent,
          children: categories.filter(
            (category) => category.parentCategory === parent._id
          ),
        }));

  const updateParams = useCallback(
    (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());
      Object.entries(updates).forEach(([key, value]) => {
        if (value === null || value === "") {
          params.delete(key);
        } else {
          params.set(key, value);
        }
      });
      params.delete("page");
      params.delete("category");

      const query = params.toString();
      const suffix = query ? `?${query}` : "";

      if ("category" in updates) {
        const nextCategory = updates.category;
        if (!nextCategory) {
          router.push(`/shop${suffix}`);
          return;
        }
        router.push(`/shop/${nextCategory}${suffix}`);
        return;
      }

      if (categoryFromPath) {
        router.push(`/shop/${categoryFromPath}${suffix}`);
        return;
      }

      router.push(suffix || pathname);
    },
    [router, searchParams, pathname, categoryFromPath]
  );

  function applyPriceFilter() {
    updateParams({
      minPrice: minPrice || null,
      maxPrice: maxPrice || null,
    });
  }

  return (
    <div className="space-y-8">
      <div>
        <h3 className="mb-4 text-xs font-medium tracking-widest uppercase">
          Categories
        </h3>
        <ul className="space-y-2">
          <li>
            <Button
              variant={!currentCategory ? "secondary" : "ghost"}
              size="sm"
              className="w-full justify-start"
              onClick={() => updateParams({ category: null })}
            >
              All Products
            </Button>
          </li>
          {tree.map((parent) => (
            <li key={parent._id} className="space-y-1">
              <Button
                variant={currentCategory === parent.slug ? "secondary" : "ghost"}
                size="sm"
                className="w-full justify-start font-medium"
                onClick={() => updateParams({ category: parent.slug })}
              >
                {parent.name}
                <span className="ml-auto text-xs text-muted-foreground">
                  {parent.productCount}
                </span>
              </Button>
              {parent.children.length > 0 && (
                <ul className="space-y-1 border-l border-border/60 pl-3">
                  {parent.children.map((child) => (
                    <li key={child._id}>
                      <Button
                        variant={
                          currentCategory === child.slug ? "secondary" : "ghost"
                        }
                        size="sm"
                        className="w-full justify-start text-sm"
                        onClick={() => updateParams({ category: child.slug })}
                      >
                        {child.name}
                        <span className="ml-auto text-xs text-muted-foreground">
                          {child.productCount}
                        </span>
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className="mb-4 text-xs font-medium tracking-widest uppercase">
          Price Range
        </h3>
        <div className="flex gap-2">
          <div className="flex-1">
            <Label htmlFor="minPrice" className="sr-only">
              Min
            </Label>
            <Input
              id="minPrice"
              type="number"
              placeholder="Min"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
            />
          </div>
          <div className="flex-1">
            <Label htmlFor="maxPrice" className="sr-only">
              Max
            </Label>
            <Input
              id="maxPrice"
              type="number"
              placeholder="Max"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
            />
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="mt-2 w-full"
          onClick={applyPriceFilter}
        >
          Apply
        </Button>
      </div>

      <div className="flex items-center gap-2">
        <Checkbox
          id="inStock"
          checked={inStock}
          onCheckedChange={(checked) =>
            updateParams({ inStock: checked ? "true" : null })
          }
        />
        <Label htmlFor="inStock" className="text-sm">
          In stock only
        </Label>
      </div>

      <div>
        <h3 className="mb-4 text-xs font-medium tracking-widest uppercase">
          Sort By
        </h3>
        <Select
          value={sort}
          onValueChange={(value) => updateParams({ sort: value })}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PRODUCT_SORT_OPTIONS.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
