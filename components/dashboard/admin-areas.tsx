"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CircleAlert,
  Eye,
  Loader2,
  MapPinned,
  Pencil,
  Plus,
  Power,
  PowerOff,
  RefreshCw,
  RotateCcw,
  Search,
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  createAdminArea,
  deleteAdminArea,
  fetchAdminAreas,
  updateAdminArea,
  type AdminArea,
  type AdminAreaInput,
} from "@/lib/admin-api";
import { cn } from "@/lib/utils";

const SELECT_CLASS =
  "flex h-9 w-full rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-input/30";

type StatusFilter = "ALL" | "active" | "inactive";

function AreaStatusBadge({ active }: { active: boolean }) {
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

function AreaFormDialog({
  area,
  onClose,
}: {
  area: AdminArea | null;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const [name, setName] = useState(area?.name ?? "");
  const [city, setCity] = useState(area?.city ?? "");
  const [description, setDescription] = useState(area?.description ?? "");
  const [active, setActive] = useState(area?.active ?? true);
  const [formError, setFormError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: (input: AdminAreaInput) =>
      area ? updateAdminArea(area.id, input) : createAdminArea(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin-areas"] });
      toast.success(area ? "Service area updated" : "Service area created");
      onClose();
    },
    onError: (error) => {
      const message = error instanceof Error ? error.message : "Unable to save the service area.";
      setFormError(message);
      toast.error(message);
    },
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedCity = city.trim();
    const trimmedDescription = description.trim();

    if (trimmedName.length < 2) {
      setFormError("Area name must be at least 2 characters.");
      return;
    }
    if (trimmedCity.length < 2) {
      setFormError("City or district must be at least 2 characters.");
      return;
    }
    if (trimmedDescription.length < 5) {
      setFormError("Description must be at least 5 characters.");
      return;
    }

    setFormError(null);
    mutation.mutate({
      name: trimmedName,
      city: trimmedCity,
      description: trimmedDescription,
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
          <DialogTitle>{area ? "Edit service area" : "Create service area"}</DialogTitle>
          <DialogDescription>
            {area
              ? "Update the area name, city or district, description, or active status."
              : "Add a new collection area where customers can request pickups."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="area-name">
                Area name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="area-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="e.g. Banani"
                maxLength={80}
                disabled={mutation.isPending}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="area-city">
                City or district <span className="text-destructive">*</span>
              </Label>
              <Input
                id="area-city"
                value={city}
                onChange={(event) => setCity(event.target.value)}
                placeholder="e.g. Dhaka"
                maxLength={80}
                disabled={mutation.isPending}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="area-description">
              Short description <span className="text-destructive">*</span>
            </Label>
            <Textarea
              id="area-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Describe the neighbourhoods or streets covered by this service area."
              rows={3}
              maxLength={500}
              disabled={mutation.isPending}
            />
          </div>

          <label
            htmlFor="area-active"
            className="flex cursor-pointer items-start gap-3 rounded-lg border border-border/70 bg-muted/20 p-3"
          >
            <input
              id="area-active"
              type="checkbox"
              checked={active}
              onChange={(event) => setActive(event.target.checked)}
              disabled={mutation.isPending}
              className="mt-0.5 size-4 accent-primary"
            />
            <span>
              <span className="block text-sm font-medium">Active service area</span>
              <span className="block text-xs text-muted-foreground">
                Inactive areas cannot be selected for new pickup requests.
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
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
              {area ? "Save changes" : "Create area"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function AreaDetailsDialog({
  area,
  onClose,
  onEdit,
}: {
  area: AdminArea;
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
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{area.name}</DialogTitle>
          <DialogDescription>
            {area.city} · {area.usageCount} {area.usageCount === 1 ? "request" : "requests"} using
            this area
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-wrap items-center gap-2">
          <AreaStatusBadge active={area.active} />
          <Badge variant="secondary" className="font-medium">
            {area.city}
          </Badge>
        </div>

        <p className="text-sm leading-relaxed text-muted-foreground">{area.description}</p>

        <p className="rounded-lg bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
          {area.canDelete
            ? "This area is not used in any collection requests, so it can be deleted."
            : "This area is used in existing collection requests. Deactivate it instead of deleting it so historical requests stay intact."}
        </p>

        <div className="flex flex-col-reverse gap-2 border-t border-border/60 pt-4 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button type="button" onClick={onEdit}>
            <Pencil aria-hidden="true" />
            Edit area
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function AdminAreas() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [formOpen, setFormOpen] = useState(false);
  const [editingArea, setEditingArea] = useState<AdminArea | null>(null);
  const [detailsArea, setDetailsArea] = useState<AdminArea | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminArea | null>(null);

  const areasQuery = useQuery({
    queryKey: ["admin-areas"],
    queryFn: fetchAdminAreas,
  });

  const toggleMutation = useMutation({
    mutationFn: (area: AdminArea) => updateAdminArea(area.id, { active: !area.active }),
    onSuccess: (updated) => {
      void queryClient.invalidateQueries({ queryKey: ["admin-areas"] });
      toast.success(updated.active ? "Service area activated" : "Service area deactivated");
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Unable to update service area status.");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (area: AdminArea) => deleteAdminArea(area.id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin-areas"] });
      toast.success("Service area deleted");
      setDeleteTarget(null);
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Unable to delete service area.");
    },
  });

  const areas = areasQuery.data ?? [];
  const normalizedSearch = search.trim().toLowerCase();
  const filteredAreas = areas.filter((area) => {
    if (statusFilter === "active" && !area.active) return false;
    if (statusFilter === "inactive" && area.active) return false;
    if (!normalizedSearch) return true;
    return (
      area.name.toLowerCase().includes(normalizedSearch) ||
      area.city.toLowerCase().includes(normalizedSearch) ||
      area.description.toLowerCase().includes(normalizedSearch)
    );
  });
  const hasActiveFilters = search.trim() !== "" || statusFilter !== "ALL";

  function openCreateDialog() {
    setEditingArea(null);
    setFormOpen(true);
  }

  function openEditDialog(area: AdminArea) {
    setDetailsArea(null);
    setEditingArea(area);
    setFormOpen(true);
  }

  function resetFilters() {
    setSearch("");
    setStatusFilter("ALL");
  }

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Collection areas"
        title="Manage Service Areas"
        description="Define the cities, districts, and neighbourhoods where EcoCycle offers collection. Customers can only select active areas."
        actions={
          <Button type="button" onClick={openCreateDialog}>
            <Plus aria-hidden="true" />
            New Area
          </Button>
        }
      />

      <div className="rounded-xl bg-card p-4 ring-1 ring-foreground/10">
        <div className="flex flex-col gap-3 md:flex-row md:items-end">
          <div className="flex-1 space-y-1.5">
            <Label htmlFor="areas-search">Search service areas</Label>
            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                id="areas-search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by area name, city, or description"
                className="h-9 pl-8"
              />
            </div>
          </div>
          <div className="space-y-1.5 md:w-48">
            <Label htmlFor="areas-status">Status</Label>
            <select
              id="areas-status"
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

      {areasQuery.isPending ? <AreasTableSkeleton /> : null}

      {areasQuery.isError ? (
        <div className="rounded-xl bg-card ring-1 ring-foreground/10">
          <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
            <CircleAlert className="size-6 text-destructive" aria-hidden="true" />
            <p className="font-heading text-lg font-semibold">Unable to load service areas</p>
            <p className="max-w-md text-sm text-muted-foreground">
              {areasQuery.error instanceof Error
                ? areasQuery.error.message
                : "Something went wrong while fetching service areas."}
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                void areasQuery.refetch();
              }}
            >
              <RefreshCw aria-hidden="true" />
              Try again
            </Button>
          </div>
        </div>
      ) : null}

      {!areasQuery.isPending && !areasQuery.isError && filteredAreas.length === 0 ? (
        <div className="rounded-xl bg-card ring-1 ring-foreground/10">
          <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <MapPinned className="size-5" aria-hidden="true" />
            </span>
            <p className="font-heading text-lg font-semibold">
              {hasActiveFilters ? "No service areas match your filters" : "No service areas yet"}
            </p>
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              {hasActiveFilters
                ? "Try a different search term, change the status filter, or reset the filters."
                : "Create your first service area so customers can choose where pickups are available."}
            </p>
            {hasActiveFilters ? (
              <Button type="button" variant="outline" onClick={resetFilters}>
                <RotateCcw aria-hidden="true" />
                Clear filters
              </Button>
            ) : (
              <Button type="button" onClick={openCreateDialog}>
                <Plus aria-hidden="true" />
                New Area
              </Button>
            )}
          </div>
        </div>
      ) : null}

      {!areasQuery.isPending && !areasQuery.isError && filteredAreas.length > 0 ? (
        <div className="min-w-0 overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30 text-xs uppercase tracking-wide text-muted-foreground">
                  <th className="px-4 py-3 font-medium">Area</th>
                  <th className="px-4 py-3 font-medium">City / District</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Usage</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredAreas.map((area) => {
                  const toggling = toggleMutation.isPending && toggleMutation.variables?.id === area.id;
                  return (
                    <tr
                      key={area.id}
                      className="border-b border-border/60 last:border-0 hover:bg-muted/20"
                    >
                      <td className="px-4 py-3.5 align-top">
                        <div className="min-w-0 max-w-[340px]">
                          <p className="font-medium">{area.name}</p>
                          <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                            {area.description}
                          </p>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 align-top">{area.city}</td>
                      <td className="px-4 py-3.5 align-top">
                        <AreaStatusBadge active={area.active} />
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <p className="tabular-nums">
                          {area.usageCount} {area.usageCount === 1 ? "request" : "requests"}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {area.canDelete ? "Not used yet" : "In use — deactivate to retire"}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`View ${area.name} details`}
                            title="View details"
                            onClick={() => setDetailsArea(area)}
                          >
                            <Eye aria-hidden="true" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Edit ${area.name}`}
                            title="Edit area"
                            onClick={() => openEditDialog(area)}
                          >
                            <Pencil aria-hidden="true" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            aria-label={area.active ? `Deactivate ${area.name}` : `Activate ${area.name}`}
                            title={area.active ? "Deactivate" : "Activate"}
                            disabled={toggling}
                            onClick={() => toggleMutation.mutate(area)}
                          >
                            {toggling ? (
                              <Loader2 className="animate-spin" aria-hidden="true" />
                            ) : area.active ? (
                              <PowerOff aria-hidden="true" />
                            ) : (
                              <Power aria-hidden="true" />
                            )}
                          </Button>
                          <Button
                            type="button"
                            variant="destructive"
                            size="icon-sm"
                            aria-label={`Delete ${area.name}`}
                            title={
                              area.canDelete
                                ? "Delete service area"
                                : "Used in collection requests — deactivate instead"
                            }
                            disabled={!area.canDelete || deleteMutation.isPending}
                            onClick={() => setDeleteTarget(area)}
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
            Showing <span className="font-medium text-foreground">{filteredAreas.length}</span> of{" "}
            <span className="font-medium text-foreground">{areas.length}</span>{" "}
            {areas.length === 1 ? "service area" : "service areas"}
          </div>
        </div>
      ) : null}

      {formOpen ? (
        <AreaFormDialog
          area={editingArea}
          onClose={() => {
            setFormOpen(false);
            setEditingArea(null);
          }}
        />
      ) : null}

      {detailsArea ? (
        <AreaDetailsDialog
          area={detailsArea}
          onClose={() => setDetailsArea(null)}
          onEdit={() => openEditDialog(detailsArea)}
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
              <DialogTitle>Delete service area</DialogTitle>
              <DialogDescription>
                Delete{" "}
                <span className="font-medium text-foreground">
                  {deleteTarget.name}, {deleteTarget.city}
                </span>
                ? This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <p className="text-sm text-muted-foreground">
              This service area is not used in any collection requests, so it is safe to remove.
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
                Delete area
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      ) : null}
    </div>
  );
}

function AreasTableSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10" aria-busy="true">
      <div className="border-b border-border bg-muted/30 px-4 py-4">
        <Skeleton className="h-4 w-40" />
      </div>
      <div className="space-y-4 p-4">
        {Array.from({ length: 5 }).map((_, index) => (
          <div key={index} className="flex items-center gap-4">
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-3 w-64" />
            </div>
            <Skeleton className="h-5 w-20" />
            <Skeleton className="h-6 w-20 rounded-full" />
            <Skeleton className="h-8 w-24 rounded-lg" />
          </div>
        ))}
      </div>
    </div>
  );
}
