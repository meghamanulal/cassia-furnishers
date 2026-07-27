import { Fragment } from "react";
import type { Metadata } from "next";
import { getAdminCategories } from "@/actions/admin/categories";
import { CategoryForm } from "@/components/admin/category-form";
import { DeleteCategoryButton } from "@/components/admin/delete-category-button";
import { EditCategoryButton } from "@/components/admin/edit-category-button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Categories",
};

export default async function AdminCategoriesPage() {
  const { flat: categories, tree, parents } = await getAdminCategories();

  const statusById = new Map(
    categories.map((category) => [category._id, category.isActive])
  );
  const orderById = new Map(
    categories.map((category) => [category._id, category.sortOrder])
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-light tracking-tight">
            Categories
          </h1>
          <p className="mt-2 text-muted-foreground">
            {categories.length} categories — parent and subcategory hierarchy
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Dialog>
            <DialogTrigger render={<Button variant="outline" />}>
              Create Parent
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>New Parent Category</DialogTitle>
              </DialogHeader>
              <CategoryForm mode="parent" parents={parents} />
            </DialogContent>
          </Dialog>
          <Dialog>
            <DialogTrigger render={<Button />}>Create Subcategory</DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>New Subcategory</DialogTitle>
              </DialogHeader>
              <CategoryForm mode="subcategory" parents={parents} />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="rounded-xl border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Slug</TableHead>
              <TableHead>Products</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Order</TableHead>
              <TableHead className="w-32" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {tree.map((parent) => (
              <Fragment key={parent._id}>
                <TableRow className="bg-muted/20">
                  <TableCell className="font-medium">{parent.name}</TableCell>
                  <TableCell>
                    <Badge variant="outline">Parent</Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{parent.slug}</TableCell>
                  <TableCell>{parent.productCount}</TableCell>
                  <TableCell>
                    <Badge
                      variant={statusById.get(parent._id) ? "default" : "secondary"}
                    >
                      {statusById.get(parent._id) ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>
                  <TableCell>{orderById.get(parent._id) ?? 0}</TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-1">
                      <EditCategoryButton
                        category={categories.find((item) => item._id === parent._id)!}
                        parents={parents}
                      />
                      <DeleteCategoryButton
                        categoryId={parent._id}
                        productCount={parent.productCount}
                      />
                    </div>
                  </TableCell>
                </TableRow>
                {parent.children.map((child) => {
                  const childRecord = categories.find((item) => item._id === child._id)!;
                  return (
                    <TableRow key={child._id}>
                      <TableCell className="pl-10 font-medium">
                        └ {child.name}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">Subcategory</Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{child.slug}</TableCell>
                      <TableCell>{child.productCount}</TableCell>
                      <TableCell>
                        <Badge
                          variant={statusById.get(child._id) ? "default" : "secondary"}
                        >
                          {statusById.get(child._id) ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell>{orderById.get(child._id) ?? 0}</TableCell>
                      <TableCell>
                        <div className="flex items-center justify-end gap-1">
                          <EditCategoryButton
                            category={childRecord}
                            parents={parents}
                          />
                          <DeleteCategoryButton
                            categoryId={child._id}
                            productCount={child.productCount}
                          />
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </Fragment>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
