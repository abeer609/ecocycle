import { apiFetch } from "@/lib/api";
import type { PaymentStatus, ProcessingStatus, RequestStatus } from "@/lib/constants";
import type { WasteCategory } from "@/lib/public-api";

export interface ServiceAreaOption {
  id: string;
  name: string;
  city: string;
  description: string;
  active: boolean;
}

export interface RequestCategoryItem {
  categoryId: string;
  name: string;
  image: string;
  unitPrice: number;
  estimatedWeight: number;
  description: string | null;
  wasteImage: string | null;
  actualWeight: number | null;
  recyclableWeight: number | null;
  nonRecyclableWeight: number | null;
  processingStatus: ProcessingStatus;
  recyclingCenter: { id: string; name: string } | null;
  processingNotes: string | null;
}

export interface CollectionRequest {
  id: string;
  requestNumber: string;
  customerId: string;
  customer: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
  };
  categories: RequestCategoryItem[];
  estimatedFee: number;
  finalFee: number | null;
  status: RequestStatus;
  paymentStatus: PaymentStatus;
  pickup: {
    address: string;
    area: { id: string; name: string; city: string };
    preferredDate: string;
    timeSlot: string;
    instructions: string | null;
  };
  assignedOperator: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    image: string | null;
  } | null;
  schedule: { date: string; timeSlot: string } | null;
  collection: { actualDate: string; proofImage: string | null; notes: string | null } | null;
  rejectionReason: string | null;
  cancellation: { cancelledAt: string; cancelledByRole: string | null; reason: string | null } | null;
  statusHistory: Array<{
    status: RequestStatus;
    at: string;
    byRole: string | null;
    note: string | null;
  }>;
  createdAt: string;
  updatedAt: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface CustomerOverview {
  summary: {
    totalRequests: number;
    pendingRequests: number;
    scheduledPickups: number;
    completedCollections: number;
    totalWasteCollected: number;
    totalAmountPaid: number;
  };
  statusCounts: Record<RequestStatus, number>;
  recentRequests: CollectionRequest[];
}

export interface CreateRequestCategoryInput {
  categoryId: string;
  estimatedWeight: number;
  description?: string;
  wasteImage?: string;
}

export interface CreateCollectionRequestInput {
  categories: CreateRequestCategoryInput[];
  pickup: {
    address: string;
    areaId: string;
    preferredDate: string;
    timeSlot: string;
    instructions?: string;
  };
}

export interface MyRequestsParams {
  search?: string;
  status?: RequestStatus | "ALL";
  sortBy?: "createdAt" | "preferredDate" | "estimatedFee";
  sortOrder?: "asc" | "desc";
  page?: number;
  limit?: number;
}

export interface MyRequestsResponse {
  requests: CollectionRequest[];
  pagination: PaginationMeta;
}

export interface PaymentRecord {
  id: string;
  requestId: string;
  requestNumber: string | null;
  transactionId: string;
  amount: number;
  method: string | null;
  status: PaymentStatus;
  paidAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface MyPaymentsResponse {
  payments: PaymentRecord[];
  pagination: PaginationMeta;
}

export interface PaymentDetailResponse {
  payment: PaymentRecord;
  request: {
    id: string;
    requestNumber: string;
    status: RequestStatus;
    paymentStatus: PaymentStatus;
    estimatedFee: number;
    finalFee: number | null;
  } | null;
  customer: {
    name: string;
    email: string;
  } | null;
}

export interface ProfileUser {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  image: string | null;
  role: string;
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

export async function fetchServiceAreas(): Promise<ServiceAreaOption[]> {
  const data = await apiFetch<{ areas: ServiceAreaOption[] }>("/areas", { auth: false });
  return data.areas;
}

export async function fetchPublicCategories(): Promise<WasteCategory[]> {
  const data = await apiFetch<{ categories: WasteCategory[] }>("/categories", { auth: false });
  return data.categories;
}

export async function fetchCustomerOverview(): Promise<CustomerOverview> {
  return apiFetch<CustomerOverview>("/requests/stats");
}

export async function fetchMyRequests(params: MyRequestsParams = {}): Promise<MyRequestsResponse> {
  const query = buildQuery({
    search: params.search?.trim(),
    status: params.status && params.status !== "ALL" ? params.status : undefined,
    sortBy: params.sortBy,
    sortOrder: params.sortOrder,
    page: params.page,
    limit: params.limit,
  });
  return apiFetch<MyRequestsResponse>(`/requests/my${query}`);
}

export async function fetchMyRequest(id: string): Promise<CollectionRequest> {
  const data = await apiFetch<{ request: CollectionRequest }>(`/requests/${encodeURIComponent(id)}`);
  return data.request;
}

export async function createCollectionRequest(
  input: CreateCollectionRequestInput,
): Promise<CollectionRequest> {
  const data = await apiFetch<{ request: CollectionRequest }>("/requests", {
    method: "POST",
    body: input,
  });
  return data.request;
}

export async function cancelCollectionRequest(
  id: string,
  reason?: string,
): Promise<CollectionRequest> {
  const data = await apiFetch<{ request: CollectionRequest }>(
    `/requests/${encodeURIComponent(id)}/cancel`,
    {
      method: "PATCH",
      body: reason?.trim() ? { reason: reason.trim() } : {},
    },
  );
  return data.request;
}

export async function fetchMyPayments(
  params: { page?: number; limit?: number; status?: PaymentStatus | "ALL" } = {},
): Promise<MyPaymentsResponse> {
  const query = buildQuery({
    page: params.page,
    limit: params.limit,
    status: params.status && params.status !== "ALL" ? params.status : undefined,
  });
  return apiFetch<MyPaymentsResponse>(`/payments/my${query}`);
}

export async function fetchMyPayment(id: string): Promise<PaymentDetailResponse> {
  return apiFetch<PaymentDetailResponse>(`/payments/${encodeURIComponent(id)}`);
}

export async function fetchProfile(): Promise<ProfileUser> {
  const data = await apiFetch<{ user: ProfileUser }>("/profile");
  return data.user;
}

export async function updateProfile(input: {
  name?: string;
  phone?: string;
  image?: string | null;
}): Promise<ProfileUser> {
  const data = await apiFetch<{ user: ProfileUser }>("/profile", {
    method: "PATCH",
    body: input,
  });
  return data.user;
}

export interface AssistantMessage {
  role: "user" | "assistant";
  content: string;
}

export async function askWasteAssistant(messages: AssistantMessage[]): Promise<string> {
  const data = await apiFetch<{ reply: string }>("/ai/chat", {
    method: "POST",
    body: { messages },
  });
  return data.reply;
}

export async function initiatePayment(
  requestId: string,
): Promise<{ redirectUrl?: string; gatewayUrl?: string }> {
  return apiFetch<{ redirectUrl?: string; gatewayUrl?: string }>("/payments/initiate", {
    method: "POST",
    body: { requestId },
  });
}
