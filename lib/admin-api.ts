import { apiFetch } from "@/lib/api";
import type {
  CollectionRequest,
  PaginationMeta,
  PaymentRecord,
} from "@/lib/customer-api";
import type { PaymentStatus, RequestStatus } from "@/lib/constants";

export interface AdminDashboardSummary {
  totalCustomers: number;
  totalOperators: number;
  totalCollectionRequests: number;
  pendingRequests: number;
  scheduledPickups: number;
  completedRequests: number;
  totalWasteCollected: number;
  totalRecycledWaste: number;
  totalRevenue: number;
}

export interface AdminDashboardCharts {
  monthlyRequests: Array<{ month: string; count: number }>;
  monthlyRevenue: Array<{ month: string; revenue: number }>;
  categoryDistribution: Array<{ name: string; weight: number }>;
  recycledVsNonRecycled: {
    recycledWeight: number;
    nonRecycledWeight: number;
  };
  statusDistribution: Array<{ status: RequestStatus; count: number }>;
}

export interface AdminDashboardResponse {
  summary: AdminDashboardSummary;
  charts: AdminDashboardCharts;
}

export interface AdminCategory {
  id: string;
  name: string;
  description: string;
  image: string;
  acceptedExamples: string[];
  pricePerKg: number;
  active: boolean;
  usageCount: number;
  canDelete: boolean;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface AdminCategoryInput {
  name: string;
  description: string;
  image: string;
  pricePerKg: number;
  active: boolean;
}

export interface AdminArea {
  id: string;
  name: string;
  city: string;
  description: string;
  active: boolean;
  usageCount: number;
  canDelete: boolean;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface AdminAreaInput {
  name: string;
  city: string;
  description: string;
  active: boolean;
}

export interface AdminCustomerStats {
  totalRequests: number;
  activeRequests: number;
  completedRequests: number;
  totalPaid: number;
}

export interface AdminCustomer {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  image: string | null;
  active: boolean;
  banReason: string | null;
  stats: AdminCustomerStats;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface AdminCustomerDetailResponse {
  customer: AdminCustomer;
  requests: CollectionRequest[];
  payments: PaymentRecord[];
}

export interface AdminCustomersParams {
  search?: string;
  status?: "active" | "inactive" | "ALL";
  sortBy?: "createdAt" | "name" | "email";
  sortOrder?: "asc" | "desc";
  page?: number;
  limit?: number;
}

export interface AdminCustomersResponse {
  customers: AdminCustomer[];
  pagination: PaginationMeta;
}

export interface AdminOperatorStats {
  assignedRequests: number;
  activeRequests: number;
  completedRequests: number;
  totalCollectedWeight: number;
}

export interface AdminOperator {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  image: string | null;
  active: boolean;
  banReason: string | null;
  stats: AdminOperatorStats;
  canDelete: boolean;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface AdminOperatorDetailResponse {
  operator: AdminOperator;
  assignedRequests: CollectionRequest[];
}

export interface AdminOperatorsParams {
  search?: string;
  status?: "active" | "inactive" | "ALL";
  sortBy?: "createdAt" | "name" | "email";
  sortOrder?: "asc" | "desc";
  page?: number;
  limit?: number;
}

export interface AdminOperatorsResponse {
  operators: AdminOperator[];
  pagination: PaginationMeta;
}

export interface AdminRequestsParams {
  search?: string;
  status?: RequestStatus | "ALL";
  paymentStatus?: PaymentStatus | "ALL";
  sortBy?: "createdAt" | "preferredDate" | "estimatedFee" | "finalFee";
  sortOrder?: "asc" | "desc";
  page?: number;
  limit?: number;
}

export interface AdminRequestsResponse {
  requests: CollectionRequest[];
  pagination: PaginationMeta;
}

function buildQuery(params: Record<string, string | number | undefined>): string {
  const searchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === "") continue;
    searchParams.set(key, String(value));
  }
  const query = searchParams.toString();
  return query ? `?${query}` : "";
}

export async function fetchAdminDashboard(): Promise<AdminDashboardResponse> {
  return apiFetch<AdminDashboardResponse>("/admin/dashboard");
}

export async function fetchAdminCategories(): Promise<AdminCategory[]> {
  const data = await apiFetch<{ categories: AdminCategory[] }>("/admin/categories");
  return data.categories;
}

export async function createAdminCategory(input: AdminCategoryInput): Promise<AdminCategory> {
  const data = await apiFetch<{ category: AdminCategory }>("/admin/categories", {
    method: "POST",
    body: input,
  });
  return data.category;
}

export async function updateAdminCategory(
  id: string,
  input: Partial<AdminCategoryInput>,
): Promise<AdminCategory> {
  const data = await apiFetch<{ category: AdminCategory }>(
    `/admin/categories/${encodeURIComponent(id)}`,
    { method: "PATCH", body: input },
  );
  return data.category;
}

export async function deleteAdminCategory(id: string): Promise<void> {
  await apiFetch<{ success: boolean }>(`/admin/categories/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export async function fetchAdminAreas(): Promise<AdminArea[]> {
  const data = await apiFetch<{ areas: AdminArea[] }>("/admin/areas");
  return data.areas;
}

export async function createAdminArea(input: AdminAreaInput): Promise<AdminArea> {
  const data = await apiFetch<{ area: AdminArea }>("/admin/areas", {
    method: "POST",
    body: input,
  });
  return data.area;
}

export async function updateAdminArea(
  id: string,
  input: Partial<AdminAreaInput>,
): Promise<AdminArea> {
  const data = await apiFetch<{ area: AdminArea }>(`/admin/areas/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: input,
  });
  return data.area;
}

export async function deleteAdminArea(id: string): Promise<void> {
  await apiFetch<{ success: boolean }>(`/admin/areas/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export async function fetchAdminCustomers(
  params: AdminCustomersParams = {},
): Promise<AdminCustomersResponse> {
  const query = buildQuery({
    search: params.search?.trim(),
    status: params.status && params.status !== "ALL" ? params.status : undefined,
    sortBy: params.sortBy,
    sortOrder: params.sortOrder,
    page: params.page,
    limit: params.limit,
  });
  return apiFetch<AdminCustomersResponse>(`/admin/customers${query}`);
}

export async function fetchAdminCustomer(id: string): Promise<AdminCustomerDetailResponse> {
  return apiFetch<AdminCustomerDetailResponse>(`/admin/customers/${encodeURIComponent(id)}`);
}

export async function fetchAdminOperators(
  params: AdminOperatorsParams = {},
): Promise<AdminOperatorsResponse> {
  const query = buildQuery({
    search: params.search?.trim(),
    status: params.status && params.status !== "ALL" ? params.status : undefined,
    sortBy: params.sortBy,
    sortOrder: params.sortOrder,
    page: params.page,
    limit: params.limit,
  });
  return apiFetch<AdminOperatorsResponse>(`/admin/operators${query}`);
}

export async function fetchAdminOperator(id: string): Promise<AdminOperatorDetailResponse> {
  return apiFetch<AdminOperatorDetailResponse>(`/admin/operators/${encodeURIComponent(id)}`);
}

export async function fetchAdminRequests(
  params: AdminRequestsParams = {},
): Promise<AdminRequestsResponse> {
  const query = buildQuery({
    search: params.search?.trim(),
    status: params.status && params.status !== "ALL" ? params.status : undefined,
    paymentStatus:
      params.paymentStatus && params.paymentStatus !== "ALL" ? params.paymentStatus : undefined,
    sortBy: params.sortBy,
    sortOrder: params.sortOrder,
    page: params.page,
    limit: params.limit,
  });
  return apiFetch<AdminRequestsResponse>(`/admin/requests${query}`);
}

export async function fetchAdminRequest(id: string): Promise<CollectionRequest> {
  const data = await apiFetch<{ request: CollectionRequest }>(
    `/admin/requests/${encodeURIComponent(id)}`,
  );
  return data.request;
}

export async function approveAdminRequest(
  id: string,
  operatorId: string,
): Promise<CollectionRequest> {
  const data = await apiFetch<{ request: CollectionRequest }>(
    `/admin/requests/${encodeURIComponent(id)}/approve`,
    { method: "PATCH", body: { operatorId } },
  );
  return data.request;
}

export async function rejectAdminRequest(id: string, reason: string): Promise<CollectionRequest> {
  const data = await apiFetch<{ request: CollectionRequest }>(
    `/admin/requests/${encodeURIComponent(id)}/reject`,
    { method: "PATCH", body: { reason } },
  );
  return data.request;
}

export async function reassignAdminRequest(
  id: string,
  operatorId: string,
): Promise<CollectionRequest> {
  const data = await apiFetch<{ request: CollectionRequest }>(
    `/admin/requests/${encodeURIComponent(id)}/reassign`,
    { method: "PATCH", body: { operatorId } },
  );
  return data.request;
}

export async function cancelAdminRequest(id: string, reason?: string): Promise<CollectionRequest> {
  const data = await apiFetch<{ request: CollectionRequest }>(
    `/admin/requests/${encodeURIComponent(id)}/cancel`,
    { method: "PATCH", body: reason?.trim() ? { reason: reason.trim() } : {} },
  );
  return data.request;
}
