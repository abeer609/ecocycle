"use client";

import { useQuery } from "@tanstack/react-query";
import {
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  Eye,
  RefreshCw,
  RotateCcw,
  Search,
  UserRound,
  UsersRound,
} from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { AccountStatusBadge } from "@/components/dashboard/account-status-badge";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  fetchAdminCustomers,
  type AdminCustomer,
  type AdminCustomersParams,
} from "@/lib/admin-api";
import { formatCurrency } from "@/lib/format";

const PAGE_LIMIT = 8;

const SORT_OPTIONS = [
  { value: "createdAt:desc", label: "Newest customer first" },
  { value: "createdAt:asc", label: "Oldest customer first" },
  { value: "name:asc", label: "Name A–Z" },
  { value: "email:asc", label: "Email A–Z" },
] as const;

type SortValue = (typeof SORT_OPTIONS)[number]["value"];
type StatusFilter = "ALL" | "active" | "inactive";

const SELECT_CLASS =
  "flex h-9 w-full rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-input/30";

function parseSort(value: SortValue): {
  sortBy: AdminCustomersParams["sortBy"];
  sortOrder: AdminCustomersParams["sortOrder"];
} {
  const [sortBy, sortOrder] = value.split(":") as [
    NonNullable<AdminCustomersParams["sortBy"]>,
    NonNullable<AdminCustomersParams["sortOrder"]>,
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

function CustomerAvatar({ customer }: { customer: AdminCustomer }) {
  return (
    <span
      aria-hidden="true"
      className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/10 bg-cover bg-center text-xs font-semibold text-primary"
      style={customer.image ? { backgroundImage: `url(${JSON.stringify(customer.image)})` } : undefined}
    >
      {customer.image ? null : getInitials(customer.name) || <UserRound className="size-4" />}
    </span>
  );
}

export function AdminCustomers() {
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [sortValue, setSortValue] = useState<SortValue>("createdAt:desc");
  const [page, setPage] = useState(1);

  const { sortBy, sortOrder } = parseSort(sortValue);
  const params: AdminCustomersParams = {
    search: appliedSearch || undefined,
    status: statusFilter,
    sortBy,
    sortOrder,
    page,
    limit: PAGE_LIMIT,
  };

  const customersQuery = useQuery({
    queryKey: ["admin-customers", params],
    queryFn: () => fetchAdminCustomers(params),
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

  const data = customersQuery.data;
  const customers = data?.customers ?? [];
  const pagination = data?.pagination;
  const showInitialSkeleton = customersQuery.isPending;
  const showRefetching = customersQuery.isFetching && !customersQuery.isPending;
  const startItem = pagination ? (pagination.page - 1) * pagination.limit + 1 : 0;
  const endItem = pagination ? Math.min(pagination.page * pagination.limit, pagination.total) : 0;

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Customer accounts"
        title="Customers"
        description="Browse every registered customer, review their collection activity, and open customer details and payment history."
      />

      <div className="rounded-xl bg-card p-4 ring-1 ring-foreground/10">
        <form
          onSubmit={handleSearchSubmit}
          className="flex flex-col gap-4 xl:flex-row xl:items-end"
        >
          <div className="flex-1 space-y-1.5">
            <Label htmlFor="customers-search">Search customers</Label>
            <div className="flex gap-2">
              <Input
                id="customers-search"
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
              <Label htmlFor="customers-status">Account status</Label>
              <select
                id="customers-status"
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
              <Label htmlFor="customers-sort">Sort by</Label>
              <select
                id="customers-sort"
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

      {showInitialSkeleton ? <CustomersTableSkeleton /> : null}

      {customersQuery.isError ? (
        <div className="rounded-xl bg-card ring-1 ring-foreground/10">
          <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
            <CircleAlert className="size-6 text-destructive" aria-hidden="true" />
            <p className="font-heading text-lg font-semibold">Unable to load customers</p>
            <p className="max-w-md text-sm text-muted-foreground">
              {customersQuery.error instanceof Error
                ? customersQuery.error.message
                : "Something went wrong while fetching customer accounts."}
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                void customersQuery.refetch();
              }}
            >
              <RefreshCw aria-hidden="true" />
              Try again
            </Button>
          </div>
        </div>
      ) : null}

      {!showInitialSkeleton && !customersQuery.isError && customers.length === 0 ? (
        <div className="rounded-xl bg-card ring-1 ring-foreground/10">
          <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <UsersRound className="size-5" aria-hidden="true" />
            </span>
            <p className="font-heading text-lg font-semibold">
              {hasActiveFilters ? "No customers match your filters" : "No customer accounts yet"}
            </p>
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              {hasActiveFilters
                ? "Try a different search term, change the status filter, or reset the filters."
                : "Customer accounts will appear here after they register on the platform."}
            </p>
            {hasActiveFilters ? (
              <Button type="button" variant="outline" onClick={resetFilters}>
                <RotateCcw aria-hidden="true" />
                Clear filters
              </Button>
            ) : null}
          </div>
        </div>
      ) : null}

      {!showInitialSkeleton && !customersQuery.isError && customers.length > 0 && pagination ? (
        <div className="min-w-0 overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30 text-xs uppercase tracking-wide text-muted-foreground">
                  <th className="px-4 py-3 font-medium">Customer</th>
                  <th className="px-4 py-3 font-medium">Phone</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Requests</th>
                  <th className="px-4 py-3 font-medium">Total paid</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((customer) => (
                  <tr
                    key={customer.id}
                    className="border-b border-border/60 last:border-0 hover:bg-muted/20"
                  >
                    <td className="px-4 py-3.5 align-top">
                      <div className="flex items-center gap-2.5">
                        <CustomerAvatar customer={customer} />
                        <div className="min-w-0">
                          <Link
                            href={`/admin/customers/${customer.id}`}
                            className="font-medium text-primary underline-offset-4 hover:underline"
                          >
                            {customer.name}
                          </Link>
                          <p className="mt-0.5 text-xs text-muted-foreground">{customer.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 align-top text-muted-foreground">
                      {customer.phone ?? "—"}
                    </td>
                    <td className="px-4 py-3.5 align-top">
                      <AccountStatusBadge active={customer.active} />
                    </td>
                    <td className="px-4 py-3.5 align-top">
                      <p className="font-medium tabular-nums">{customer.stats.totalRequests}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {customer.stats.activeRequests} active · {customer.stats.completedRequests}{" "}
                        completed
                      </p>
                    </td>
                    <td className="px-4 py-3.5 align-top font-medium tabular-nums">
                      {formatCurrency(customer.stats.totalPaid)}
                    </td>
                    <td className="px-4 py-3.5 align-top">
                      <div className="flex justify-end">
                        <Button asChild variant="ghost" size="icon-sm">
                          <Link
                            href={`/admin/customers/${customer.id}`}
                            aria-label={`View ${customer.name} details`}
                            title="View details"
                          >
                            <Eye aria-hidden="true" />
                          </Link>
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
              {pagination.total === 1 ? "customer" : "customers"}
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
    </div>
  );
}

function CustomersTableSkeleton() {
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
