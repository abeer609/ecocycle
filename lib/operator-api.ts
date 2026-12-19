import { apiFetch } from "@/lib/api";
import type { CollectionRequest, PaginationMeta } from "@/lib/customer-api";
import type { RequestStatus } from "@/lib/constants";

export interface OperatorDashboardSummary {
  totalAssignedRequests: number;
  newAssignedRequests: number;
  scheduledPickups: number;
  collectedRequests: number;
  completedRequests: number;
}

export interface OperatorDashboardResponse {
  summary: OperatorDashboardSummary;
  charts: {
    statusDistribution: Array<{ status: RequestStatus; count: number }>;
    categoryDistribution: Array<{ name: string; weight: number }>;
    totalCollectedWeight: number;
    monthlyCollectedWeight: Array<{ month: string; weight: number }>;
  };
}

export interface OperatorRequestsParams {
  search?: string;
  status?: RequestStatus | "ALL";
  sortBy?: "createdAt" | "preferredDate" | "estimatedFee" | "finalFee";
  sortOrder?: "asc" | "desc";
  page?: number;
  limit?: number;
}

export interface OperatorRequestsResponse {
  requests: CollectionRequest[];
  pagination: PaginationMeta;
}

export interface OperatorRecyclingParams {
  search?: string;
  status?: "PAID" | "COMPLETED" | "ALL";
  page?: number;
  limit?: number;
}

export interface OperatorRecyclingResponse {
  requests: CollectionRequest[];
  pagination: PaginationMeta;
}

export interface OperatorRecyclingCenter {
  id: string;
  name: string;
  description: string | null;
}

export interface ScheduleOperatorRequestInput {
  date: string;
  timeSlot: string;
}

export interface CollectOperatorRequestInput {
  categories: Array<{ categoryId: string; actualWeight: number }>;
  collectionDate: string;
  proofImage?: string;
  notes?: string;
}

export interface UpdateOperatorRecyclingInput {
  categoryId: string;
  recyclableWeight: number;
  nonRecyclableWeight: number;
  recyclingCenterId?: string | null;
  processingNotes?: string;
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

export async function fetchOperatorDashboard(): Promise<OperatorDashboardResponse> {
  return apiFetch<OperatorDashboardResponse>("/operator/dashboard");
}

export async function fetchOperatorRequests(
  params: OperatorRequestsParams = {},
): Promise<OperatorRequestsResponse> {
  const query = buildQuery({
    search: params.search?.trim(),
    status: params.status && params.status !== "ALL" ? params.status : undefined,
    sortBy: params.sortBy,
    sortOrder: params.sortOrder,
    page: params.page,
    limit: params.limit,
  });
  return apiFetch<OperatorRequestsResponse>(`/operator/requests${query}`);
}

export async function fetchOperatorRequest(id: string): Promise<CollectionRequest> {
  const data = await apiFetch<{ request: CollectionRequest }>(
    `/operator/requests/${encodeURIComponent(id)}`,
  );
  return data.request;
}

export async function scheduleOperatorRequest(
  id: string,
  input: ScheduleOperatorRequestInput,
): Promise<CollectionRequest> {
  const data = await apiFetch<{ request: CollectionRequest }>(
    `/operator/requests/${encodeURIComponent(id)}/schedule`,
    { method: "PATCH", body: input },
  );
  return data.request;
}

export async function collectOperatorRequest(
  id: string,
  input: CollectOperatorRequestInput,
): Promise<CollectionRequest> {
  const data = await apiFetch<{ request: CollectionRequest }>(
    `/operator/requests/${encodeURIComponent(id)}/collect`,
    { method: "PATCH", body: input },
  );
  return data.request;
}

export async function confirmOperatorFinalFee(id: string): Promise<CollectionRequest> {
  const data = await apiFetch<{ request: CollectionRequest }>(
    `/operator/requests/${encodeURIComponent(id)}/confirm-fee`,
    { method: "PATCH", body: {} },
  );
  return data.request;
}

export async function fetchOperatorRecycling(
  params: OperatorRecyclingParams = {},
): Promise<OperatorRecyclingResponse> {
  const query = buildQuery({
    search: params.search?.trim(),
    status: params.status && params.status !== "ALL" ? params.status : undefined,
    page: params.page,
    limit: params.limit,
  });
  return apiFetch<OperatorRecyclingResponse>(`/operator/recycling${query}`);
}

export async function fetchOperatorRecyclingCenters(): Promise<OperatorRecyclingCenter[]> {
  const data = await apiFetch<{ centers: OperatorRecyclingCenter[] }>("/operator/recycling/centers");
  return data.centers;
}

export async function updateOperatorRecycling(
  id: string,
  input: UpdateOperatorRecyclingInput,
): Promise<CollectionRequest> {
  const data = await apiFetch<{ request: CollectionRequest }>(
    `/operator/requests/${encodeURIComponent(id)}/recycling`,
    { method: "PATCH", body: input },
  );
  return data.request;
}

export async function completeOperatorRequest(id: string): Promise<CollectionRequest> {
  const data = await apiFetch<{ request: CollectionRequest }>(
    `/operator/requests/${encodeURIComponent(id)}/complete`,
    { method: "PATCH", body: {} },
  );
  return data.request;
}
