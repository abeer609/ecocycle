"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  CircleAlert,
  Clock,
  Cpu,
  CreditCard,
  GlassWater,
  Info,
  Layers,
  Leaf,
  Loader2,
  MapPin,
  Newspaper,
  PackageCheck,
  Recycle,
  RefreshCw,
  Scale,
  Truck,
  Wrench,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { PaymentStatusBadge, RequestStatusBadge } from "@/components/dashboard/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ImageUpload } from "@/components/ui/image-upload";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { ApiError } from "@/lib/api";
import { TIME_SLOTS } from "@/lib/constants";
import {
  createCollectionRequest,
  fetchPublicCategories,
  fetchServiceAreas,
  type CollectionRequest,
  type CreateCollectionRequestInput,
} from "@/lib/customer-api";
import {
  formatCurrency,
  formatDateOnly,
  formatWeight,
  getTodayDateInput,
  isTimeSlotPassed,
} from "@/lib/format";
import type { WasteCategory } from "@/lib/public-api";
import { cn } from "@/lib/utils";

interface CategoryDraft {
  estimatedWeight: string;
  description: string;
  wasteImage: string;
}

interface PickupDraft {
  address: string;
  areaId: string;
  preferredDate: string;
  timeSlot: string;
  instructions: string;
}

const STEPS = [
  { shortLabel: "Categories", title: "Select waste categories" },
  { shortLabel: "Quantities", title: "Estimated quantities" },
  { shortLabel: "Pickup", title: "Pickup information" },
  { shortLabel: "Review", title: "Review request" },
  { shortLabel: "Submit", title: "Submit request" },
] as const;

const EMPTY_PICKUP: PickupDraft = {
  address: "",
  areaId: "",
  preferredDate: "",
  timeSlot: "",
  instructions: "",
};

const SLOT_PASSED_MESSAGE =
  "This pickup time slot has already passed. Choose a later time slot.";

const SELECT_CLASS =
  "flex h-9 w-full rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:bg-input/30";

function roundAmount(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function getCategoryIcon(name: string) {
  const normalized = name.toLowerCase();
  if (normalized.includes("electronic") || normalized.includes("e-waste")) return Cpu;
  if (normalized.includes("glass")) return GlassWater;
  if (normalized.includes("metal")) return Wrench;
  if (normalized.includes("organic") || normalized.includes("food") || normalized.includes("compost")) {
    return Leaf;
  }
  if (normalized.includes("paper") || normalized.includes("cardboard")) return Newspaper;
  if (normalized.includes("plastic")) return Recycle;
  return Layers;
}

function scrollToWizardTop(): void {
  if (typeof window !== "undefined") {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

export function CustomerRequestWizard() {
  const queryClient = useQueryClient();
  const [step, setStep] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [drafts, setDrafts] = useState<Record<string, CategoryDraft>>({});
  const [uploadingMap, setUploadingMap] = useState<Record<string, boolean>>({});
  const [pickup, setPickup] = useState<PickupDraft>(EMPTY_PICKUP);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [createdRequest, setCreatedRequest] = useState<CollectionRequest | null>(null);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const categoriesQuery = useQuery({
    queryKey: ["public-categories"],
    queryFn: fetchPublicCategories,
    staleTime: 60_000,
  });
  const areasQuery = useQuery({
    queryKey: ["public-areas"],
    queryFn: fetchServiceAreas,
    staleTime: 60_000,
  });

  const submitMutation = useMutation({
    mutationFn: createCollectionRequest,
    onSuccess: (request) => {
      setCreatedRequest(request);
      setSubmitError(null);
      void queryClient.invalidateQueries({ queryKey: ["customer-overview"] });
      void queryClient.invalidateQueries({ queryKey: ["my-requests"] });
      toast.success(`Request ${request.requestNumber} submitted successfully.`);
      scrollToWizardTop();
    },
    onError: (error) => {
      const message =
        error instanceof ApiError
          ? error.message
          : "Unable to submit your request. Please try again.";
      setSubmitError(message);
      toast.error(message);
    },
  });

  const categories = categoriesQuery.data ?? [];
  const areas = areasQuery.data ?? [];
  const selectedCategories = selectedIds
    .map((id) => categories.find((category) => category.id === id))
    .filter((category): category is WasteCategory => Boolean(category));
  const selectedArea = areas.find((area) => area.id === pickup.areaId);
  const selectedSlotLabel =
    TIME_SLOTS.find((slot) => slot.value === pickup.timeSlot)?.label ?? pickup.timeSlot;
  const selectedSlotPassed =
    pickup.preferredDate !== "" &&
    pickup.timeSlot !== "" &&
    isTimeSlotPassed(pickup.preferredDate, pickup.timeSlot, now);
  const availableSlotsCount = TIME_SLOTS.filter(
    (slot) =>
      pickup.preferredDate === "" ||
      !isTimeSlotPassed(pickup.preferredDate, slot.value, now),
  ).length;
  const hasPassedSlots = pickup.preferredDate !== "" && availableSlotsCount < TIME_SLOTS.length;
  const anyUploading = selectedIds.some((id) => uploadingMap[id]);

  const estimatedFee = roundAmount(
    selectedCategories.reduce((total, category) => {
      const weight = Number(drafts[category.id]?.estimatedWeight ?? 0);
      if (!Number.isFinite(weight) || weight <= 0) return total;
      return total + weight * category.pricePerKg;
    }, 0),
  );

  function clearError(key: string) {
    setErrors((previous) => {
      if (!(key in previous)) return previous;
      const next = { ...previous };
      delete next[key];
      return next;
    });
  }

  function toggleCategory(categoryId: string) {
    setSelectedIds((previous) =>
      previous.includes(categoryId)
        ? previous.filter((id) => id !== categoryId)
        : [...previous, categoryId],
    );
    setDrafts((previous) =>
      previous[categoryId]
        ? previous
        : {
            ...previous,
            [categoryId]: { estimatedWeight: "", description: "", wasteImage: "" },
          },
    );
    clearError("categories");
  }

  function updateDraft(categoryId: string, patch: Partial<CategoryDraft>) {
    setDrafts((previous) => ({
      ...previous,
      [categoryId]: {
        ...(previous[categoryId] ?? { estimatedWeight: "", description: "", wasteImage: "" }),
        ...patch,
      },
    }));
  }

  function updatePickup(patch: Partial<PickupDraft>, errorKey?: string) {
    setPickup((previous) => ({ ...previous, ...patch }));
    if (errorKey) clearError(errorKey);
  }

  function handlePreferredDateChange(nextDate: string) {
    const selectedSlotNowPassed =
      pickup.timeSlot !== "" && isTimeSlotPassed(nextDate, pickup.timeSlot, new Date());
    setPickup((previous) => ({
      ...previous,
      preferredDate: nextDate,
      ...(selectedSlotNowPassed ? { timeSlot: "" } : {}),
    }));
    setErrors((previous) => {
      const next = { ...previous };
      delete next.preferredDate;
      delete next.timeSlot;
      if (selectedSlotNowPassed) {
        next.timeSlot = SLOT_PASSED_MESSAGE;
      }
      return next;
    });
  }

  function validateCategories(): boolean {
    if (selectedIds.length === 0) {
      setErrors({ categories: "Select at least one waste category to continue." });
      return false;
    }
    setErrors({});
    return true;
  }

  function validateQuantities(): boolean {
    const next: Record<string, string> = {};
    for (const id of selectedIds) {
      const draft = drafts[id] ?? { estimatedWeight: "", description: "", wasteImage: "" };
      const weight = Number(draft.estimatedWeight);
      if (!draft.estimatedWeight.trim() || !Number.isFinite(weight) || weight <= 0) {
        next[`weight-${id}`] = "Enter an estimated weight greater than 0 kg.";
      } else if (weight > 100000) {
        next[`weight-${id}`] = "Estimated weight must be 100,000 kg or less.";
      }
      if (draft.description.trim().length > 500) {
        next[`description-${id}`] = "Description must be 500 characters or fewer.";
      }
    }
    if (selectedIds.some((id) => uploadingMap[id])) {
      next.uploading = "Wait for your image upload to finish before continuing.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function validatePickup(): boolean {
    const next: Record<string, string> = {};
    const address = pickup.address.trim();
    if (address.length < 5) {
      next.address = "Enter a complete pickup address.";
    } else if (address.length > 300) {
      next.address = "Pickup address must be 300 characters or fewer.";
    }
    if (!pickup.areaId) {
      next.areaId = "Select an active service area.";
    }
    if (!pickup.preferredDate) {
      next.preferredDate = "Choose a preferred pickup date.";
    } else if (pickup.preferredDate < getTodayDateInput()) {
      next.preferredDate = "Preferred pickup date cannot be in the past.";
    }
    if (!pickup.timeSlot) {
      next.timeSlot = "Choose a preferred pickup time slot.";
    } else if (
      pickup.preferredDate &&
      isTimeSlotPassed(pickup.preferredDate, pickup.timeSlot, new Date())
    ) {
      next.timeSlot = SLOT_PASSED_MESSAGE;
    }
    if (pickup.instructions.trim().length > 500) {
      next.instructions = "Instructions must be 500 characters or fewer.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function goNext() {
    if (step === 1 && !validateCategories()) return;
    if (step === 2 && !validateQuantities()) return;
    if (step === 3 && !validatePickup()) return;
    if (step >= 4) {
      setErrors({});
      setStep((current) => Math.min(5, current + 1));
      scrollToWizardTop();
      return;
    }
    setErrors({});
    setStep((current) => current + 1);
    scrollToWizardTop();
  }

  function goBack() {
    if (submitMutation.isPending) return;
    setErrors({});
    setSubmitError(null);
    setStep((current) => Math.max(1, current - 1));
    scrollToWizardTop();
  }

  function handleSubmit() {
    setSubmitError(null);
    if (!validateCategories() || !validateQuantities() || !validatePickup()) {
      setSubmitError("Please review your request details before submitting.");
      return;
    }

    const input: CreateCollectionRequestInput = {
      categories: selectedIds.map((id) => {
        const draft = drafts[id]!;
        return {
          categoryId: id,
          estimatedWeight: Number(draft.estimatedWeight),
          ...(draft.description.trim() ? { description: draft.description.trim() } : {}),
          ...(draft.wasteImage ? { wasteImage: draft.wasteImage } : {}),
        };
      }),
      pickup: {
        address: pickup.address.trim(),
        areaId: pickup.areaId,
        preferredDate: new Date(`${pickup.preferredDate}T00:00:00.000Z`).toISOString(),
        timeSlot: pickup.timeSlot,
        ...(pickup.instructions.trim() ? { instructions: pickup.instructions.trim() } : {}),
      },
    };

    submitMutation.mutate(input);
  }

  function resetWizard() {
    setCreatedRequest(null);
    setStep(1);
    setSelectedIds([]);
    setDrafts({});
    setUploadingMap({});
    setPickup(EMPTY_PICKUP);
    setErrors({});
    setSubmitError(null);
    scrollToWizardTop();
  }

  if (createdRequest) {
    return (
      <div className="space-y-6">
        <DashboardPageHeader
          eyebrow="Request submitted"
          title="Your pickup request is in!"
          description="Our admin team reviews every request and assigns an available operator. You can track each update from your request details page."
        />
        <Card className="overflow-hidden">
          <div className="border-b border-border/60 bg-secondary/40 px-6 py-8 text-center">
            <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm">
              <CheckCircle2 className="size-7" aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-heading text-2xl font-semibold tracking-tight">
              Request {createdRequest.requestNumber} submitted
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
              We saved your selected categories, estimated weights, unit prices, and pickup
              information. Your request is now waiting for admin review.
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <RequestStatusBadge status={createdRequest.status} />
              <PaymentStatusBadge status={createdRequest.paymentStatus} />
            </div>
          </div>
          <CardContent className="space-y-6 py-6">
            <dl className="grid gap-4 rounded-xl border border-border/70 bg-muted/20 p-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-1">
                <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Request number
                </dt>
                <dd className="font-medium">{createdRequest.requestNumber}</dd>
              </div>
              <div className="space-y-1">
                <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Estimated fee
                </dt>
                <dd className="font-medium">{formatCurrency(createdRequest.estimatedFee)}</dd>
              </div>
              <div className="space-y-1">
                <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Preferred pickup
                </dt>
                <dd className="font-medium">
                  {formatDateOnly(createdRequest.pickup.preferredDate)}
                </dd>
              </div>
              <div className="space-y-1">
                <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Pickup area
                </dt>
                <dd className="font-medium">
                  {createdRequest.pickup.area.name}, {createdRequest.pickup.area.city}
                </dd>
              </div>
            </dl>

            <div className="flex flex-wrap justify-center gap-2">
              <Button asChild>
                <Link href={`/dashboard/requests/${createdRequest.id}`}>
                  View request details
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <Button type="button" variant="outline" onClick={resetWizard}>
                Submit another request
              </Button>
              <Button asChild variant="ghost">
                <Link href="/dashboard">Back to dashboard</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const categoryLoadError = categoriesQuery.isError;
  const selectedCountLabel =
    selectedIds.length === 0
      ? "No categories selected"
      : `${selectedIds.length} ${selectedIds.length === 1 ? "category" : "categories"} selected`;

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Request waste collection"
        title="Schedule a new pickup"
        description="Complete the five quick steps below. You can review everything before submitting — an admin team member reviews requests and assigns an operator."
      />

      <Card>
        <CardContent className="space-y-6 pt-6">
          <ol className="grid grid-cols-5 gap-2 sm:gap-4" aria-label="Request progress">
            {STEPS.map((item, index) => {
              const number = index + 1;
              const active = step === number;
              const complete = step > number;
              return (
                <li key={item.shortLabel} className="flex flex-col items-center gap-1.5 text-center">
                  <span
                    className={cn(
                      "flex size-8 items-center justify-center rounded-full border text-xs font-semibold transition-colors",
                      complete
                        ? "border-primary bg-primary text-primary-foreground"
                        : active
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border bg-background text-muted-foreground",
                    )}
                    aria-current={active ? "step" : undefined}
                  >
                    {complete ? <Check className="size-4" aria-hidden="true" /> : number}
                  </span>
                  <span
                    className={cn(
                      "text-[11px] font-medium leading-tight sm:text-xs",
                      active || complete ? "text-foreground" : "text-muted-foreground",
                    )}
                  >
                    {item.shortLabel}
                  </span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      "h-1 w-full rounded-full",
                      complete || active ? "bg-primary" : "bg-muted",
                    )}
                  />
                </li>
              );
            })}
          </ol>

          {step === 1 ? (
            <WizardSection
              title="Step 1: Select waste categories"
              description="Choose one or more active categories you want collected. You can select multiple categories in a single request."
            >
              {categoriesQuery.isPending ? (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {Array.from({ length: 6 }).map((_, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-3 rounded-xl border border-border/70 bg-card p-4"
                    >
                      <Skeleton className="size-10 shrink-0 rounded-lg" />
                      <Skeleton className="h-5 w-32" />
                    </div>
                  ))}
                </div>
              ) : categoryLoadError ? (
                <InlineLoadError
                  message="We couldn't load the active waste categories right now."
                  onRetry={() => {
                    void categoriesQuery.refetch();
                  }}
                />
              ) : categories.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border px-5 py-8 text-center">
                  <p className="font-heading text-base font-semibold">No active categories yet</p>
                  <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
                    There are no active waste categories available for requests right now. Please
                    check back shortly.
                  </p>
                </div>
              ) : (
                <>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {categories.map((category) => {
                      const selected = selectedIds.includes(category.id);
                      const Icon = getCategoryIcon(category.name);
                      return (
                        <button
                          key={category.id}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => toggleCategory(category.id)}
                          className={cn(
                            "group flex items-center gap-3 rounded-xl border bg-card p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-sm focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                            selected
                              ? "border-primary bg-secondary/40 ring-2 ring-primary/20"
                              : "border-border/70",
                          )}
                        >
                          <span
                            aria-hidden="true"
                            className={cn(
                              "flex size-10 shrink-0 items-center justify-center rounded-lg transition-colors",
                              selected
                                ? "bg-primary text-primary-foreground"
                                : "bg-primary/10 text-primary group-hover:bg-primary/15",
                            )}
                          >
                            <Icon className="size-5" />
                          </span>
                          <span
                            className={cn(
                              "font-heading text-sm font-semibold leading-snug sm:text-base",
                              selected ? "text-primary" : "text-foreground",
                            )}
                          >
                            {category.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex items-center justify-between gap-2 text-sm text-muted-foreground">
                    <span>{selectedCountLabel}</span>
                    {selectedIds.length > 0 ? (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedIds([]);
                          setErrors({});
                        }}
                        className="text-xs font-medium text-primary underline-offset-4 hover:underline"
                      >
                        Clear selection
                      </button>
                    ) : null}
                  </div>
                </>
              )}
              {errors.categories ? <FieldError>{errors.categories}</FieldError> : null}
            </WizardSection>
          ) : null}

          {step === 2 ? (
            <WizardSection
              title="Step 2: Estimated waste quantity"
              description="Enter an estimated weight for each selected category. The estimate is only for initial pricing and planning — the operator records actual weight after collection."
            >
              {selectedCategories.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border px-5 py-8 text-center">
                  <p className="text-sm text-muted-foreground">
                    No categories are selected. Go back to Step 1 to choose categories.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {selectedCategories.map((category) => {
                    const draft = drafts[category.id] ?? {
                      estimatedWeight: "",
                      description: "",
                      wasteImage: "",
                    };
                    const weight = Number(draft.estimatedWeight);
                    const lineTotal =
                      Number.isFinite(weight) && weight > 0 ? roundAmount(weight * category.pricePerKg) : 0;
                    const weightError = errors[`weight-${category.id}`];
                    const descriptionError = errors[`description-${category.id}`];
                    const Icon = getCategoryIcon(category.name);
                    return (
                      <div
                        key={category.id}
                        className="rounded-2xl border border-border/70 bg-background p-4 sm:p-5"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border/60 pb-4">
                          <div className="flex items-center gap-3">
                            <span
                              aria-hidden="true"
                              className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"
                            >
                              <Icon className="size-5" />
                            </span>
                            <div>
                              <p className="font-heading text-base font-semibold">{category.name}</p>
                              <p className="text-xs text-muted-foreground">
                                {formatCurrency(category.pricePerKg)} per kg
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-xs text-muted-foreground">Estimated line total</p>
                            <p className="font-heading text-lg font-semibold tabular-nums">
                              {lineTotal > 0 ? formatCurrency(lineTotal) : "—"}
                            </p>
                          </div>
                        </div>

                        <div className="mt-4 grid gap-4 sm:grid-cols-2">
                          <div className="space-y-2">
                            <Label htmlFor={`weight-${category.id}`}>
                              Estimated weight (kg)
                              <span className="text-destructive">*</span>
                            </Label>
                            <Input
                              id={`weight-${category.id}`}
                              type="number"
                              min="0.01"
                              step="0.1"
                              inputMode="decimal"
                              placeholder="e.g. 5"
                              value={draft.estimatedWeight}
                              onChange={(event) => {
                                updateDraft(category.id, { estimatedWeight: event.target.value });
                                clearError(`weight-${category.id}`);
                              }}
                              aria-invalid={Boolean(weightError)}
                            />
                            {weightError ? <FieldError>{weightError}</FieldError> : null}
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor={`description-${category.id}`}>
                              Description <span className="text-muted-foreground">(optional)</span>
                            </Label>
                            <Input
                              id={`description-${category.id}`}
                              placeholder="e.g. flattened boxes, rinsed bottles"
                              maxLength={500}
                              value={draft.description}
                              onChange={(event) => {
                                updateDraft(category.id, { description: event.target.value });
                                clearError(`description-${category.id}`);
                              }}
                              aria-invalid={Boolean(descriptionError)}
                            />
                            {descriptionError ? <FieldError>{descriptionError}</FieldError> : null}
                          </div>

                          <div className="sm:col-span-2">
                            <ImageUpload
                              purpose="waste"
                              value={draft.wasteImage}
                              onChange={(url) => updateDraft(category.id, { wasteImage: url })}
                              onUploadingChange={(uploading) =>
                                setUploadingMap((previous) => ({
                                  ...previous,
                                  [category.id]: uploading,
                                }))
                              }
                              label="Waste image (optional)"
                              description="Add a photo of this category's waste to help the operator prepare. JPEG, PNG, or WebP up to 5MB."
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
              {errors.uploading ? <FieldError>{errors.uploading}</FieldError> : null}
              <div className="flex items-center justify-between gap-3 rounded-xl border border-primary/15 bg-secondary/40 p-4 text-sm">
                <span className="flex items-center gap-2 text-muted-foreground">
                  <Scale className="size-4 shrink-0 text-primary" aria-hidden="true" />
                  Running estimated fee
                </span>
                <span className="font-heading text-lg font-semibold tabular-nums">
                  {formatCurrency(estimatedFee)}
                </span>
              </div>
            </WizardSection>
          ) : null}

          {step === 3 ? (
            <WizardSection
              title="Step 3: Pickup information"
              description="Tell us where and when to collect the waste. Only active service areas managed by our team can be selected."
            >
              {areasQuery.isPending ? (
                <div className="space-y-3">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-10 w-full" />
                </div>
              ) : areasQuery.isError ? (
                <InlineLoadError
                  message="We couldn't load the active service areas right now."
                  onRetry={() => {
                    void areasQuery.refetch();
                  }}
                />
              ) : areas.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border px-5 py-8 text-center">
                  <p className="text-sm text-muted-foreground">
                    No active service areas are available right now. Please check back shortly.
                  </p>
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="pickup-address">
                      Pickup address <span className="text-destructive">*</span>
                    </Label>
                    <Textarea
                      id="pickup-address"
                      placeholder="House, road, block, landmark"
                      maxLength={300}
                      value={pickup.address}
                      onChange={(event) => updatePickup({ address: event.target.value }, "address")}
                      aria-invalid={Boolean(errors.address)}
                    />
                    {errors.address ? <FieldError>{errors.address}</FieldError> : null}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="pickup-area">
                      City or area <span className="text-destructive">*</span>
                    </Label>
                    <select
                      id="pickup-area"
                      className={SELECT_CLASS}
                      value={pickup.areaId}
                      onChange={(event) => updatePickup({ areaId: event.target.value }, "areaId")}
                      aria-invalid={Boolean(errors.areaId)}
                    >
                      <option value="">Select an active service area</option>
                      {areas.map((area) => (
                        <option key={area.id} value={area.id}>
                          {area.name} — {area.city}
                        </option>
                      ))}
                    </select>
                    {errors.areaId ? <FieldError>{errors.areaId}</FieldError> : null}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="pickup-date">
                      Preferred pickup date <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="pickup-date"
                      type="date"
                      min={getTodayDateInput()}
                      value={pickup.preferredDate}
                      onChange={(event) => handlePreferredDateChange(event.target.value)}
                      aria-invalid={Boolean(errors.preferredDate)}
                    />
                    {errors.preferredDate ? <FieldError>{errors.preferredDate}</FieldError> : null}
                  </div>

                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="pickup-slot">
                      Preferred time slot <span className="text-destructive">*</span>
                    </Label>
                    <select
                      id="pickup-slot"
                      className={SELECT_CLASS}
                      value={pickup.timeSlot}
                      onChange={(event) => updatePickup({ timeSlot: event.target.value }, "timeSlot")}
                      aria-invalid={Boolean(errors.timeSlot) || selectedSlotPassed}
                    >
                      <option value="">Select a time slot</option>
                      {TIME_SLOTS.map((slot) => {
                        const passed = isTimeSlotPassed(pickup.preferredDate, slot.value, now);
                        return (
                          <option key={slot.value} value={slot.value} disabled={passed}>
                            {slot.label}
                            {passed ? " (passed)" : ""}
                          </option>
                        );
                      })}
                    </select>
                    {errors.timeSlot ? (
                      <FieldError>{errors.timeSlot}</FieldError>
                    ) : selectedSlotPassed ? (
                      <FieldError>{SLOT_PASSED_MESSAGE}</FieldError>
                    ) : pickup.preferredDate && availableSlotsCount === 0 ? (
                      <p className="text-xs text-muted-foreground">
                        All time slots for this date have already passed. Choose a later date.
                      </p>
                    ) : hasPassedSlots ? (
                      <p className="text-xs text-muted-foreground">
                        Time slots that have already passed are unavailable for the selected date.
                      </p>
                    ) : null}
                  </div>

                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="pickup-instructions">
                      Additional instructions{" "}
                      <span className="text-muted-foreground">(optional)</span>
                    </Label>
                    <Textarea
                      id="pickup-instructions"
                      placeholder="Gate code, parking notes, or anything the operator should know"
                      maxLength={500}
                      value={pickup.instructions}
                      onChange={(event) =>
                        updatePickup({ instructions: event.target.value }, "instructions")
                      }
                      aria-invalid={Boolean(errors.instructions)}
                    />
                    {errors.instructions ? <FieldError>{errors.instructions}</FieldError> : null}
                  </div>
                </div>
              )}
            </WizardSection>
          ) : null}

          {step === 4 ? (
            <WizardSection
              title="Step 4: Review request"
              description="Check your categories, quantities, fees, and pickup details before moving to the final submit step."
            >
              <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="flex items-center gap-2 font-heading text-base font-semibold">
                      <PackageCheck className="size-4 text-primary" aria-hidden="true" />
                      Selected categories
                    </h3>
                    <Button type="button" variant="ghost" size="sm" onClick={() => setStep(1)}>
                      Edit
                    </Button>
                  </div>
                  <div className="space-y-3">
                    {selectedCategories.map((category) => {
                      const draft = drafts[category.id]!;
                      const weight = Number(draft.estimatedWeight);
                      return (
                        <div
                          key={category.id}
                          className="flex items-start gap-3 rounded-xl border border-border/70 bg-background p-3"
                        >
                          <div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-muted">
                            <Image
                              src={category.image}
                              alt={category.name}
                              fill
                              sizes="56px"
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <p className="font-medium">{category.name}</p>
                              <p className="text-sm font-semibold tabular-nums">
                                {formatCurrency(roundAmount(weight * category.pricePerKg))}
                              </p>
                            </div>
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              {formatWeight(weight)} × {formatCurrency(category.pricePerKg)}/kg
                            </p>
                            {draft.description.trim() ? (
                              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                                Note: {draft.description.trim()}
                              </p>
                            ) : null}
                            {draft.wasteImage ? (
                              <a
                                href={draft.wasteImage}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-1 inline-block text-xs font-medium text-primary underline-offset-4 hover:underline"
                              >
                                View attached waste image
                              </a>
                            ) : null}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-primary/15 bg-secondary/40 p-4">
                    <span className="text-sm font-medium text-muted-foreground">
                      Estimated collection fee
                    </span>
                    <span className="font-heading text-2xl font-semibold tabular-nums">
                      {formatCurrency(estimatedFee)}
                    </span>
                  </div>
                  <p className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
                    <Info className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden="true" />
                    This estimate uses current category prices. The final fee is calculated by the
                    backend from the actual weight recorded at collection using the unit prices
                    saved with your request.
                  </p>
                </div>

                <div className="space-y-5">
                  <Card size="sm">
                    <CardHeader>
                      <div className="flex items-center justify-between gap-2">
                        <CardTitle className="flex items-center gap-2 font-heading text-base font-semibold">
                          <MapPin className="size-4 text-primary" aria-hidden="true" />
                          Pickup details
                        </CardTitle>
                        <Button type="button" variant="ghost" size="sm" onClick={() => setStep(3)}>
                          Edit
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3 text-sm">
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                          Address
                        </p>
                        <p className="mt-0.5 whitespace-pre-line">{pickup.address.trim()}</p>
                      </div>
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                          Service area
                        </p>
                        <p className="mt-0.5">
                          {selectedArea
                            ? `${selectedArea.name}, ${selectedArea.city}`
                            : "Not selected"}
                        </p>
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <p className="flex items-center gap-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                            <CalendarDays className="size-3.5" aria-hidden="true" />
                            Preferred date
                          </p>
                          <p className="mt-0.5">
                            {pickup.preferredDate
                              ? formatDateOnly(`${pickup.preferredDate}T00:00:00.000Z`)
                              : "Not selected"}
                          </p>
                        </div>
                        <div>
                          <p className="flex items-center gap-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                            <Clock className="size-3.5" aria-hidden="true" />
                            Time slot
                          </p>
                          <p className="mt-0.5">{selectedSlotLabel || "Not selected"}</p>
                        </div>
                      </div>
                      {pickup.instructions.trim() ? (
                        <div>
                          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                            Instructions
                          </p>
                          <p className="mt-0.5 whitespace-pre-line text-muted-foreground">
                            {pickup.instructions.trim()}
                          </p>
                        </div>
                      ) : null}
                    </CardContent>
                  </Card>
                </div>
              </div>
            </WizardSection>
          ) : null}

          {step === 5 ? (
            <WizardSection
              title="Step 5: Submit request"
              description="Submit your request to the EcoCycle team. An administrator will review it, approve or reject it, and assign an operator — customers cannot assign operators or approve their own requests."
            >
              <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <ReviewSummaryItem
                    icon={<PackageCheck className="size-4" aria-hidden="true" />}
                    label="Waste categories"
                    value={`${selectedCategories.length} selected: ${selectedCategories
                      .map((category) => category.name)
                      .join(", ")}`}
                  />
                  <ReviewSummaryItem
                    icon={<Scale className="size-4" aria-hidden="true" />}
                    label="Estimated collection fee"
                    value={formatCurrency(estimatedFee)}
                  />
                  <ReviewSummaryItem
                    icon={<MapPin className="size-4" aria-hidden="true" />}
                    label="Pickup location"
                    value={`${pickup.address.trim()}${
                      selectedArea ? `, ${selectedArea.name}, ${selectedArea.city}` : ""
                    }`}
                  />
                  <ReviewSummaryItem
                    icon={<CalendarDays className="size-4" aria-hidden="true" />}
                    label="Preferred pickup window"
                    value={`${formatDateOnly(`${pickup.preferredDate}T00:00:00.000Z`)} · ${
                      selectedSlotLabel || "—"
                    }`}
                  />
                </div>

                <div className="flex items-start gap-2 rounded-xl border border-primary/15 bg-secondary/40 p-4 text-sm leading-relaxed text-muted-foreground">
                  <Truck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                  Once submitted, your request starts with status <strong>Requested</strong> and
                  payment status <strong>Unpaid</strong>. You can cancel it while it is Requested,
                  Approved, or Scheduled.
                </div>

                {submitError ? (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
                  >
                    <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                    <span>{submitError}</span>
                  </div>
                ) : null}
              </div>
            </WizardSection>
          ) : null}

          <div className="flex flex-col-reverse gap-2 border-t border-border/60 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              {step > 1 ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={goBack}
                  disabled={submitMutation.isPending}
                >
                  <ArrowLeft aria-hidden="true" />
                  Back
                </Button>
              ) : null}
            </div>
            <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center">
              {step === 2 && anyUploading ? (
                <span className="text-xs text-muted-foreground">Waiting for image upload...</span>
              ) : null}
              {step < 5 ? (
                <Button
                  type="button"
                  onClick={goNext}
                  disabled={
                    (step === 1 && (categoriesQuery.isPending || categoryLoadError || categories.length === 0)) ||
                    (step === 2 && (selectedCategories.length === 0 || anyUploading)) ||
                    (step === 3 && (areasQuery.isPending || areasQuery.isError || areas.length === 0))
                  }
                >
                  {step === 4 ? "Continue to Submit" : "Continue"}
                  <ArrowRight aria-hidden="true" />
                </Button>
              ) : (
                <Button
                  type="button"
                  onClick={handleSubmit}
                  disabled={submitMutation.isPending || anyUploading}
                >
                  {submitMutation.isPending ? (
                    <Loader2 className="animate-spin" aria-hidden="true" />
                  ) : (
                    <CreditCard aria-hidden="true" />
                  )}
                  {submitMutation.isPending ? "Submitting request..." : "Submit Request"}
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function WizardSection({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="space-y-4">
      <div className="space-y-1">
        <h2 className="font-heading text-xl font-semibold tracking-tight">{title}</h2>
        <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">{description}</p>
      </div>
      {children}
    </section>
  );
}

function FieldError({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="text-xs text-destructive">
      {children}
    </p>
  );
}

function InlineLoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-8 text-center">
      <CircleAlert className="size-5 text-destructive" aria-hidden="true" />
      <p className="text-sm text-muted-foreground">{message}</p>
      <Button type="button" variant="outline" size="sm" onClick={onRetry}>
        <RefreshCw aria-hidden="true" />
        Try again
      </Button>
    </div>
  );
}

function ReviewSummaryItem({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-border/70 bg-background p-4">
      <p className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
        <span className="text-primary">{icon}</span>
        {label}
      </p>
      <p className="mt-1.5 text-sm font-medium leading-relaxed">{value}</p>
    </div>
  );
}
