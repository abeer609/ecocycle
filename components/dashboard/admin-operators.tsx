"use client";

import { useQuery } from "@tanstack/react-query";
import {
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  Eye,
  Pencil,
  Plus,
  Power,
  PowerOff,
  RefreshCw,
  RotateCcw,
  Search,
  Trash2,
  UserRound,
  UsersRound,
} from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import {
  OperatorDeleteDialog,
  OperatorFormDialog,
  OperatorStatusBadge,
  OperatorToggleDialog,
} from "@/components/dashboard/admin-operator-actions";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  fetchAdminOperators,
  type AdminOperator,
  type AdminOperatorsParams,
} from "@/lib/admin-api";
import { formatWeight } from "@/lib/format";

const PAGE_LIMIT = 8;

const SORT_OPTIONS = [
  { value: "createdAt:desc", label: "Newest operator first" },
  { value: "createdAt:asc", label: "Oldest operator first" },
  { value: "name:asc", label: "Name A–Z" },
  { value: "email:asc", label: "Email A–Z" },
] as const;

type SortValue = (typeof SORT_OPTIONS)[number]["value"];
type StatusFilter = "ALL" | "active" | "inactive";

const SELECT_CLASS =
  "flex h-9 w-full rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-input/30";

function parseSort(value: SortValue): {
  sortBy: AdminOperatorsParams["sortBy"];
  sortOrder: AdminOperatorsParams["sortOrder"];
} {
  const [sortBy, sortOrder] = value.split(":") as [
    NonNullable<AdminOperatorsParams["sortBy"]>,
    NonNullable<AdminOperatorsParams["sortOrder"]>,
  ];
  return { sortBy, sortOrder };
}

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function OperatorAvatar({ operator }: { operator: AdminOperator }) {
  return (
    <span
      aria-hidden="true"
      className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/10 bg-cover bg-center text-xs font-semibold text-primary"
      style={operator.image ? { backgroundImage: `url(${JSON.stringify(operator.image)})` } : undefined}
    >
      {operator.image ? null : getInitials(operator.name) || <UserRound className="size-4" />}
    </span>
  );
}

export function AdminOperators() {
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [sortValue, setSortValue] = useState<SortValue>("createdAt:desc");
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editingOperator, setEditingOperator] = useState<AdminOperator | null>(null);
  const [toggleTarget, setToggleTarget] = useState<AdminOperator | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminOperator | null>(null);

  const { sortBy, sortOrder } = parseSort(sortValue);
  const params: AdminOperatorsParams = {
    search: appliedSearch || undefined,
    status: statusFilter,
    sortBy,
    sortOrder,
    page,
    limit: PAGE_LIMIT,
  };

  const operatorsQuery = useQuery({
    queryKey: ["admin-operators", params],
    queryFn: () => fetchAdminOperators(params),
  });

  const hasActiveFilters =
    appliedSearch !== "" || statusFilter !== "ALL" || sortValue !== "createdAt:desc";

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAppliedSearch(searchInput.trim());
    setPage(1);
  }

  function resetFilters() {
    setSearchInput("");
    setAppliedSearch("");
    setStatusFilter("ALL");
    setSortValue("createdAt:desc");
    setPage(1);
  }

  function openCreateDialog() {
    setEditingOperator(null);
    setFormOpen(true);
  }

  function openEditDialog(operator: AdminOperator) {
    setEditingOperator(operator);
    setFormOpen(true);
  }

  const data = operatorsQuery.data;
  const operators = data?.operators ?? [];
  const pagination = data?.pagination;
  const showInitialSkeleton = operatorsQuery.isPending;
  const showRefetching = operatorsQuery.isFetching && !operatorsQuery.isPending;
  const startItem = pagination ? (pagination.page - 1) * pagination.limit + 1 : 0;
  const endItem = pagination ? Math.min(pagination.page * pagination.limit, pagination.total) : 0;

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Operator accounts"
        title="Manage Operators"
        description="Create operator accounts, review assigned requests and collection statistics, and deactivate or remove accounts."
        actions={
          <Button type="button" onClick={openCreateDialog}>
            <Plus aria-hidden="true" />
            Add Operator
          </Button>
        }
      />

      <div className="rounded-xl bg-card p-4 ring-1 ring-foreground/10">
        <form
          onSubmit={handleSearchSubmit}
          className="flex flex-col gap-4 xl:flex-row xl:items-end"
        >
          <div className="flex-1 space-y-1.5">
            <Label htmlFor="operators-search">Search operators</Label>
            <div className="flex gap-2">
              <Input
                id="operators-search"
                placeholder="Search by name, email, or phone"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                className="h-9"
              />
              <Button type="submit" variant="secondary" className="shrink-0">
                <Search aria-hidden="true" />
                Search
              </Button>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:w-[420px]">
            <div className="space-y-1.5">
              <Label htmlFor="operators-status">Account status</Label>
              <select
                id="operators-status"
                className={SELECT_CLASS}
                value={statusFilter}
                onChange={(event) => {
                  setStatusFilter(event.target.value as StatusFilter);
                  setPage(1);
                }}
              >
                <option value="ALL">All statuses</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="operators-sort">Sort by</Label>
              <select
                id="operators-sort"
                className={SELECT_CLASS}
                value={sortValue}
                onChange={(event) => {
                  setSortValue(event.target.value as SortValue);
                  setPage(1);
                }}
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {hasActiveFilters ? (
            <Button type="button" variant="ghost" className="w-fit shrink-0" onClick={resetFilters}>
              <RotateCcw aria-hidden="true" />
              Reset
            </Button>
          ) : null}
        </form>
      </div>

      {showInitialSkeleton ? <OperatorsTableSkeleton /> : null}

      {operatorsQuery.isError ? (
        <div className="rounded-xl bg-card ring-1 ring-foreground/10">
          <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
            <CircleAlert className="size-6 text-destructive" aria-hidden="true" />
            <p className="font-heading text-lg font-semibold">Unable to load operators</p>
            <p className="max-w-md text-sm text-muted-foreground">
              {operatorsQuery.error instanceof Error
                ? operatorsQuery.error.message
                : "Something went wrong while fetching operator accounts."}
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                void operatorsQuery.refetch();
              }}
            >
              <RefreshCw aria-hidden="true" />
              Try again
            </Button>
          </div>
        </div>
      ) : null}

      {!showInitialSkeleton && !operatorsQuery.isError && operators.length === 0 ? (
        <div className="rounded-xl bg-card ring-1 ring-foreground/10">
          <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <UsersRound className="size-5" aria-hidden="true" />
            </span>
            <p className="font-heading text-lg font-semibold">
              {hasActiveFilters ? "No operators match your filters" : "No operator accounts yet"}
            </p>
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              {hasActiveFilters
                ? "Try a different search term, change the status filter, or reset the filters."
                : "Create an operator account so approved collection requests can be assigned."}
            </p>
            {hasActiveFilters ? (
              <Button type="button" variant="outline" onClick={resetFilters}>
                <RotateCcw aria-hidden="true" />
                Clear filters
              </Button>
            ) : (
              <Button type="button" onClick={openCreateDialog}>
                <Plus aria-hidden="true" />
                Add Operator
              </Button>
            )}
          </div>
        </div>
      ) : null}

      {!showInitialSkeleton && !operatorsQuery.isError && operators.length > 0 && pagination ? (
        <div className="min-w-0 overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30 text-xs uppercase tracking-wide text-muted-foreground">
                  <th className="px-4 py-3 font-medium">Operator</th>
                  <th className="px-4 py-3 font-medium">Phone</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Assigned requests</th>
                  <th className="px-4 py-3 font-medium">Collected</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {operators.map((operator) => (
                  <tr
                    key={operator.id}
                    className="border-b border-border/60 last:border-0 hover:bg-muted/20"
                  >
                    <td className="px-4 py-3.5 align-top">
                      <div className="flex items-center gap-2.5">
                        <OperatorAvatar operator={operator} />
                        <div className="min-w-0">
                          <Link
                            href={`/admin/operators/${operator.id}`}
                            className="font-medium text-primary underline-offset-4 hover:underline"
                          >
                            {operator.name}
                          </Link>
                          <p className="mt-0.5 text-xs text-muted-foreground">{operator.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 align-top text-muted-foreground">
                      {operator.phone ?? "—"}
                    </td>
                    <td className="px-4 py-3.5 align-top">
                      <OperatorStatusBadge active={operator.active} />
                    </td>
                    <td className="px-4 py-3.5 align-top">
                      <p className="font-medium tabular-nums">{operator.stats.assignedRequests}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {operator.stats.activeRequests} active · {operator.stats.completedRequests}{" "}
                        completed
                      </p>
                    </td>
                    <td className="px-4 py-3.5 align-top tabular-nums">
                      {formatWeight(operator.stats.totalCollectedWeight)}
                    </td>
                    <td className="px-4 py-3.5 align-top">
                      <div className="flex items-center justify-end gap-1">
                        <Button asChild variant="ghost" size="icon-sm">
                          <Link
                            href={`/admin/operators/${operator.id}`}
                            aria-label={`View ${operator.name} details`}
                            title="View details"
                          >
                            <Eye aria-hidden="true" />
                          </Link>
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Edit ${operator.name}`}
                          title="Edit operator"
                          onClick={() => openEditDialog(operator)}
                        >
                          <Pencil aria-hidden="true" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          aria-label={
                            operator.active
                              ? `Deactivate ${operator.name}`
                              : `Activate ${operator.name}`
                          }
                          title={operator.active ? "Deactivate" : "Activate"}
                          onClick={() => setToggleTarget(operator)}
                        >
                          {operator.active ? (
                            <PowerOff aria-hidden="true" />
                          ) : (
                            <Power aria-hidden="true" />
                          )}
                        </Button>
                        <Button
                          type="button"
                          variant="destructive"
                          size="icon-sm"
                          aria-label={`Delete ${operator.name}`}
                          title={
                            operator.canDelete
                              ? "Delete operator account"
                              : "Has assigned requests — deactivate instead"
                          }
                          disabled={!operator.canDelete}
                          onClick={() => setDeleteTarget(operator)}
                        >
                          <Trash2 aria-hidden="true" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col items-start justify-between gap-3 border-t border-border/60 px-4 py-3 text-sm sm:flex-row sm:items-center">
            <p className="text-muted-foreground">
              Showing{" "}
              <span className="font-medium text-foreground">
                {startItem}–{endItem}
              </span>{" "}
              of <span className="font-medium text-foreground">{pagination.total}</span>{" "}
              {pagination.total === 1 ? "operator" : "operators"}
              {showRefetching ? " · Refreshing..." : ""}
            </p>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!pagination.hasPreviousPage || showRefetching}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
              >
                <ChevronLeft aria-hidden="true" />
                Previous
              </Button>
              <span className="min-w-24 text-center text-xs text-muted-foreground">
                Page {pagination.page} of {Math.max(1, pagination.totalPages)}
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!pagination.hasNextPage || showRefetching}
                onClick={() => setPage((current) => current + 1)}
              >
                Next
                <ChevronRight aria-hidden="true" />
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      {formOpen ? (
        <OperatorFormDialog
          operator={editingOperator}
          onClose={() => {
            setFormOpen(false);
            setEditingOperator(null);
          }}
        />
      ) : null}

      {toggleTarget ? (
        <OperatorToggleDialog operator={toggleTarget} onClose={() => setToggleTarget(null)} />
      ) : null}

      {deleteTarget ? (
        <OperatorDeleteDialog operator={deleteTarget} onClose={() => setDeleteTarget(null)} />
      ) : null}
    </div>
  );
}

function OperatorsTableSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10" aria-busy="true">
      <div className="border-b border-border bg-muted/30 px-4 py-4">
        <Skeleton className="h-4 w-40" />
      </div>
      <div className="space-y-4 p-4">
        {Array.from({ length: 5 }).map((_, index) => (
          <div key={index} className="flex items-center gap-4">
            <Skeleton className="size-9 shrink-0 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-3 w-52" />
            </div>
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-6 w-20 rounded-full" />
            <Skeleton className="h-8 w-24 rounded-lg" />
          </div>
        ))}
      </div>
    </div>
  );
}
