"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CircleAlert,
  Eye,
  Loader2,
  Pencil,
  Plus,
  Power,
  PowerOff,
  RefreshCw,
  RotateCcw,
  Search,
  Tags,
  Trash2,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ImageUpload } from "@/components/ui/image-upload";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  createAdminCategory,
  deleteAdminCategory,
  fetchAdminCategories,
  updateAdminCategory,
  type AdminCategory,
  type AdminCategoryInput,
} from "@/lib/admin-api";
import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";

const SELECT_CLASS =
  "flex h-9 w-full rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-input/30";

type StatusFilter = "ALL" | "active" | "inactive";

function CategoryStatusBadge({ active }: { active: boolean }) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "font-medium",
        active
          ? "border-primary/30 bg-primary/10 text-primary"
          : "border-border bg-muted text-muted-foreground",
      )}
    >
      {active ? "Active" : "Inactive"}
    </Badge>
  );
}

function CategoryFormDialog({
  category,
  onClose,
}: {
  category: AdminCategory | null;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const [name, setName] = useState(category?.name ?? "");
  const [description, setDescription] = useState(category?.description ?? "");
  const [pricePerKg, setPricePerKg] = useState(
    category ? String(category.pricePerKg) : "",
  );
  const [image, setImage] = useState(category?.image ?? "");
  const [active, setActive] = useState(category?.active ?? true);
  const [imageUploading, setImageUploading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: (input: AdminCategoryInput) =>
      category ? updateAdminCategory(category.id, input) : createAdminCategory(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin-categories"] });
      toast.success(category ? "Category updated" : "Category created");
      onClose();
    },
    onError: (error) => {
      const message = error instanceof Error ? error.message : "Unable to save the category.";
      setFormError(message);
      toast.error(message);
    },
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedDescription = description.trim();
    const price = Number(pricePerKg);

    if (trimmedName.length < 2) {
      setFormError("Category name must be at least 2 characters.");
      return;
    }
    if (trimmedDescription.length < 10) {
      setFormError("Description must be at least 10 characters.");
      return;
    }
    if (!image) {
      setFormError("Upload a category image before saving.");
      return;
    }
    if (!Number.isFinite(price) || price < 0) {
      setFormError("Enter a valid price per kg of 0 or more.");
      return;
    }

    setFormError(null);
    mutation.mutate({
      name: trimmedName,
      description: trimmedDescription,
      image,
      pricePerKg: price,
      active,
    });
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !mutation.isPending) onClose();
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{category ? "Edit waste category" : "Create waste category"}</DialogTitle>
          <DialogDescription>
            {category
              ? "Update the category details, image, pricing, or active status."
              : "Add a new waste category that customers can select when requesting a pickup."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="category-name">
              Category name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="category-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Textile Waste"
              maxLength={80}
              disabled={mutation.isPending}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="category-description">
              Description <span className="text-destructive">*</span>
            </Label>
            <Textarea
              id="category-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Describe what belongs in this category and how it is handled."
              rows={3}
              maxLength={1000}
              disabled={mutation.isPending}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="category-price">
              Price per kg <span className="text-destructive">*</span>
            </Label>
            <Input
              id="category-price"
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              value={pricePerKg}
              onChange={(event) => setPricePerKg(event.target.value)}
              placeholder="e.g. 25"
              disabled={mutation.isPending}
            />
          </div>

          <ImageUpload
            purpose="category"
            value={image}
            onChange={(url) => {
              setImage(url);
              setFormError(null);
            }}
            onUploadingChange={setImageUploading}
            label="Category image"
            description="JPEG, PNG, or WebP up to 5MB."
            required
            disabled={mutation.isPending}
          />

          <label
            htmlFor="category-active"
            className="flex cursor-pointer items-start gap-3 rounded-lg border border-border/70 bg-muted/20 p-3"
          >
            <input
              id="category-active"
              type="checkbox"
              checked={active}
              onChange={(event) => setActive(event.target.checked)}
              disabled={mutation.isPending}
              className="mt-0.5 size-4 accent-primary"
            />
            <span>
              <span className="block text-sm font-medium">Active category</span>
              <span className="block text-xs text-muted-foreground">
                Inactive categories remain in historical requests but cannot be selected for new
                pickups.
              </span>
            </span>
          </label>

          {formError ? (
            <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">
              {formError}
            </p>
          ) : null}

          <div className="flex flex-col-reverse gap-2 border-t border-border/60 pt-4 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={mutation.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={mutation.isPending || imageUploading}>
              {mutation.isPending ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
              {category ? "Save changes" : "Create category"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function CategoryDetailsDialog({
  category,
  onClose,
  onEdit,
}: {
  category: AdminCategory;
  onClose: () => void;
  onEdit: () => void;
}) {
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{category.name}</DialogTitle>
          <DialogDescription>
            {formatCurrency(category.pricePerKg)} per kg · {category.usageCount}{" "}
            {category.usageCount === 1 ? "request" : "requests"} using this category
          </DialogDescription>
        </DialogHeader>

        <div
          role="img"
          aria-label={`${category.name} image`}
          className="h-44 w-full rounded-xl bg-muted bg-cover bg-center"
          style={{ backgroundImage: `url(${JSON.stringify(category.image)})` }}
        />

        <div className="flex flex-wrap items-center gap-2">
          <CategoryStatusBadge active={category.active} />
          <Badge variant="secondary" className="font-medium">
            {formatCurrency(category.pricePerKg)} / kg
          </Badge>
        </div>

        <p className="text-sm leading-relaxed text-muted-foreground">{category.description}</p>

        {category.acceptedExamples.length > 0 ? (
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Accepted examples
            </p>
            <div className="flex flex-wrap gap-1.5">
              {category.acceptedExamples.map((example) => (
                <Badge key={example} variant="outline">
                  {example}
                </Badge>
              ))}
            </div>
          </div>
        ) : null}

        <p className="rounded-lg bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
          {category.canDelete
            ? "This category is not used in any collection requests, so it can be deleted."
            : "This category is used in existing collection requests. Deactivate it instead of deleting it so historical requests stay intact."}
        </p>

        <div className="flex flex-col-reverse gap-2 border-t border-border/60 pt-4 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button type="button" onClick={onEdit}>
            <Pencil aria-hidden="true" />
            Edit category
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function AdminCategories() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [formOpen, setFormOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<AdminCategory | null>(null);
  const [detailsCategory, setDetailsCategory] = useState<AdminCategory | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminCategory | null>(null);

  const categoriesQuery = useQuery({
    queryKey: ["admin-categories"],
    queryFn: fetchAdminCategories,
  });

  const toggleMutation = useMutation({
    mutationFn: (category: AdminCategory) =>
      updateAdminCategory(category.id, { active: !category.active }),
    onSuccess: (updated) => {
      void queryClient.invalidateQueries({ queryKey: ["admin-categories"] });
      toast.success(updated.active ? "Category activated" : "Category deactivated");
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Unable to update category status.");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (category: AdminCategory) => deleteAdminCategory(category.id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin-categories"] });
      toast.success("Category deleted");
      setDeleteTarget(null);
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Unable to delete category.");
    },
  });

  const categories = categoriesQuery.data ?? [];
  const normalizedSearch = search.trim().toLowerCase();
  const filteredCategories = categories.filter((category) => {
    if (statusFilter === "active" && !category.active) return false;
    if (statusFilter === "inactive" && category.active) return false;
    if (!normalizedSearch) return true;
    return (
      category.name.toLowerCase().includes(normalizedSearch) ||
      category.description.toLowerCase().includes(normalizedSearch)
    );
  });
  const hasActiveFilters = search.trim() !== "" || statusFilter !== "ALL";

  function openCreateDialog() {
    setEditingCategory(null);
    setFormOpen(true);
  }

  function openEditDialog(category: AdminCategory) {
    setDetailsCategory(null);
    setEditingCategory(category);
    setFormOpen(true);
  }

  function resetFilters() {
    setSearch("");
    setStatusFilter("ALL");
  }

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Waste categories"
        title="Manage Waste Categories"
        description="Create and maintain the waste categories customers can select. Categories used by existing requests should be deactivated rather than deleted."
        actions={
          <Button type="button" onClick={openCreateDialog}>
            <Plus aria-hidden="true" />
            New Category
          </Button>
        }
      />

      <div className="rounded-xl bg-card p-4 ring-1 ring-foreground/10">
        <div className="flex flex-col gap-3 md:flex-row md:items-end">
          <div className="flex-1 space-y-1.5">
            <Label htmlFor="categories-search">Search categories</Label>
            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                id="categories-search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by name or description"
                className="h-9 pl-8"
              />
            </div>
          </div>
          <div className="space-y-1.5 md:w-48">
            <Label htmlFor="categories-status">Status</Label>
            <select
              id="categories-status"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value as StatusFilter)}
              className={SELECT_CLASS}
            >
              <option value="ALL">All statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
          {hasActiveFilters ? (
            <Button type="button" variant="ghost" className="w-fit" onClick={resetFilters}>
              <RotateCcw aria-hidden="true" />
              Reset
            </Button>
          ) : null}
        </div>
      </div>

      {categoriesQuery.isPending ? <CategoriesTableSkeleton /> : null}

      {categoriesQuery.isError ? (
        <div className="rounded-xl bg-card ring-1 ring-foreground/10">
          <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
            <CircleAlert className="size-6 text-destructive" aria-hidden="true" />
            <p className="font-heading text-lg font-semibold">Unable to load categories</p>
            <p className="max-w-md text-sm text-muted-foreground">
              {categoriesQuery.error instanceof Error
                ? categoriesQuery.error.message
                : "Something went wrong while fetching waste categories."}
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                void categoriesQuery.refetch();
              }}
            >
              <RefreshCw aria-hidden="true" />
              Try again
            </Button>
          </div>
        </div>
      ) : null}

      {!categoriesQuery.isPending && !categoriesQuery.isError && filteredCategories.length === 0 ? (
        <div className="rounded-xl bg-card ring-1 ring-foreground/10">
          <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Tags className="size-5" aria-hidden="true" />
            </span>
            <p className="font-heading text-lg font-semibold">
              {hasActiveFilters ? "No categories match your filters" : "No waste categories yet"}
            </p>
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              {hasActiveFilters
                ? "Try a different search term, change the status filter, or reset the filters."
                : "Create your first waste category so customers can request collection."}
            </p>
            {hasActiveFilters ? (
              <Button type="button" variant="outline" onClick={resetFilters}>
                <RotateCcw aria-hidden="true" />
                Clear filters
              </Button>
            ) : (
              <Button type="button" onClick={openCreateDialog}>
                <Plus aria-hidden="true" />
                New Category
              </Button>
            )}
          </div>
        </div>
      ) : null}

      {!categoriesQuery.isPending && !categoriesQuery.isError && filteredCategories.length > 0 ? (
        <div className="min-w-0 overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30 text-xs uppercase tracking-wide text-muted-foreground">
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-4 py-3 font-medium">Price / kg</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Usage</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCategories.map((category) => {
                  const toggling =
                    toggleMutation.isPending && toggleMutation.variables?.id === category.id;
                  return (
                    <tr
                      key={category.id}
                      className="border-b border-border/60 last:border-0 hover:bg-muted/20"
                    >
                      <td className="px-4 py-3.5 align-top">
                        <div className="flex items-start gap-3">
                          <span
                            aria-hidden="true"
                            className="mt-0.5 size-11 shrink-0 rounded-lg bg-muted bg-cover bg-center ring-1 ring-border/60"
                            style={{ backgroundImage: `url(${JSON.stringify(category.image)})` }}
                          />
                          <div className="min-w-0 max-w-[340px]">
                            <p className="font-medium">{category.name}</p>
                            <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                              {category.description}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 align-top font-medium tabular-nums">
                        {formatCurrency(category.pricePerKg)}
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <CategoryStatusBadge active={category.active} />
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <p className="tabular-nums">
                          {category.usageCount}{" "}
                          {category.usageCount === 1 ? "request" : "requests"}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {category.canDelete ? "Not used yet" : "In use — deactivate to retire"}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`View ${category.name} details`}
                            title="View details"
                            onClick={() => setDetailsCategory(category)}
                          >
                            <Eye aria-hidden="true" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Edit ${category.name}`}
                            title="Edit category"
                            onClick={() => openEditDialog(category)}
                          >
                            <Pencil aria-hidden="true" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            aria-label={
                              category.active
                                ? `Deactivate ${category.name}`
                                : `Activate ${category.name}`
                            }
                            title={category.active ? "Deactivate" : "Activate"}
                            disabled={toggling}
                            onClick={() => toggleMutation.mutate(category)}
                          >
                            {toggling ? (
                              <Loader2 className="animate-spin" aria-hidden="true" />
                            ) : category.active ? (
                              <PowerOff aria-hidden="true" />
                            ) : (
                              <Power aria-hidden="true" />
                            )}
                          </Button>
                          <Button
                            type="button"
                            variant="destructive"
                            size="icon-sm"
                            aria-label={`Delete ${category.name}`}
                            title={
                              category.canDelete
                                ? "Delete category"
                                : "Used in collection requests — deactivate instead"
                            }
                            disabled={!category.canDelete || deleteMutation.isPending}
                            onClick={() => setDeleteTarget(category)}
                          >
                            <Trash2 aria-hidden="true" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="border-t border-border/60 px-4 py-3 text-sm text-muted-foreground">
            Showing <span className="font-medium text-foreground">{filteredCategories.length}</span>{" "}
            of <span className="font-medium text-foreground">{categories.length}</span>{" "}
            {categories.length === 1 ? "category" : "categories"}
          </div>
        </div>
      ) : null}

      {formOpen ? (
        <CategoryFormDialog
          category={editingCategory}
          onClose={() => {
            setFormOpen(false);
            setEditingCategory(null);
          }}
        />
      ) : null}

      {detailsCategory ? (
        <CategoryDetailsDialog
          category={detailsCategory}
          onClose={() => setDetailsCategory(null)}
          onEdit={() => openEditDialog(detailsCategory)}
        />
      ) : null}

      {deleteTarget ? (
        <Dialog
          open
          onOpenChange={(open) => {
            if (!open && !deleteMutation.isPending) setDeleteTarget(null);
          }}
        >
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Delete category</DialogTitle>
              <DialogDescription>
                Delete <span className="font-medium text-foreground">{deleteTarget.name}</span>?
                This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <p className="text-sm text-muted-foreground">
              This category is not used in any collection requests, so it is safe to remove.
            </p>
            <div className="flex flex-col-reverse gap-2 border-t border-border/60 pt-4 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDeleteTarget(null)}
                disabled={deleteMutation.isPending}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                onClick={() => deleteMutation.mutate(deleteTarget)}
                disabled={deleteMutation.isPending}
              >
                {deleteMutation.isPending ? (
                  <Loader2 className="animate-spin" aria-hidden="true" />
                ) : (
                  <Trash2 aria-hidden="true" />
                )}
                Delete category
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      ) : null}
    </div>
  );
}

function CategoriesTableSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10" aria-busy="true">
      <div className="border-b border-border bg-muted/30 px-4 py-4">
        <Skeleton className="h-4 w-40" />
      </div>
      <div className="space-y-4 p-4">
        {Array.from({ length: 5 }).map((_, index) => (
          <div key={index} className="flex items-center gap-4">
            <Skeleton className="size-11 shrink-0 rounded-lg" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-3 w-64" />
            </div>
            <Skeleton className="h-5 w-16" />
            <Skeleton className="h-6 w-20 rounded-full" />
            <Skeleton className="h-8 w-24 rounded-lg" />
          </div>
        ))}
      </div>
    </div>
  );
}
