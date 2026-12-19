"use client";

import { useQuery } from "@tanstack/react-query";
import {
  CalendarClock,
  CheckCircle2,
  CircleAlert,
  ClipboardList,
  Clock3,
  Recycle,
  RefreshCw,
  Scale,
  UserCheck,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchAdminDashboard, type AdminDashboardResponse } from "@/lib/admin-api";
import { REQUEST_STATUS_LABELS, type RequestStatus } from "@/lib/constants";
import { formatCurrency, formatWeight } from "@/lib/format";
import { cn } from "@/lib/utils";

const CHART_COLORS = [
  "#1f7a55",
  "#2f9e7a",
  "#3b82f6",
  "#f59e0b",
  "#8b5cf6",
  "#06b6d4",
  "#ef4444",
  "#64748b",
];

const STATUS_COLORS: Record<RequestStatus, string> = {
  REQUESTED: "#f59e0b",
  APPROVED: "#0ea5e9",
  REJECTED: "#ef4444",
  SCHEDULED: "#8b5cf6",
  COLLECTED: "#06b6d4",
  AWAITING_PAYMENT: "#f97316",
  PAID: "#10b981",
  COMPLETED: "#1f7a55",
  CANCELLED: "#94a3b8",
};

interface ChartTooltipItem {
  name?: string | number;
  value?: number | string;
  color?: string;
}

function formatMonthLabel(month: string): string {
  const [year, monthNumber] = month.split("-").map(Number);
  if (!year || !monthNumber) return month;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    year: "2-digit",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, monthNumber - 1, 1)));
}

function ChartTooltip({
  active,
  payload,
  label,
  valueFormatter,
}: {
  active?: boolean;
  payload?: readonly ChartTooltipItem[];
  label?: string | number;
  valueFormatter?: (value: number) => string;
}) {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  const value = typeof item.value === "number" ? item.value : Number(item.value ?? 0);
  const title = typeof label === "string" && label ? label : item.name ? String(item.name) : "";
  const subtitle = label && item.name ? String(item.name) : "";

  return (
    <div className="rounded-lg bg-popover px-3 py-2 text-xs text-popover-foreground shadow-md ring-1 ring-foreground/10">
      {title ? <p className="font-medium">{title}</p> : null}
      <p className={cn("tabular-nums text-muted-foreground", subtitle && "mt-0.5")}>
        {subtitle ? `${subtitle}: ` : ""}
        <span className="font-medium text-foreground">
          {valueFormatter ? valueFormatter(value) : value}
        </span>
      </p>
    </div>
  );
}

function ChartCard({
  title,
  description,
  children,
  className,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Card className={cn("min-w-0 overflow-hidden", className)}>
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="min-w-0">{children}</CardContent>
    </Card>
  );
}

function EmptyChart({ message }: { message: string }) {
  return (
    <div className="flex h-[260px] flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-muted/20 px-4 text-center">
      <p className="max-w-xs text-sm text-muted-foreground">{message}</p>
    </div>
  );
}

function OverviewSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading admin overview">
      <div className="space-y-2 border-b border-border/60 pb-6">
        <Skeleton className="h-3 w-28" />
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 9 }).map((_, index) => (
          <div key={index} className="rounded-xl bg-card p-5 ring-1 ring-foreground/10">
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="size-9 rounded-lg" />
            </div>
            <Skeleton className="mt-3 h-8 w-24" />
            <Skeleton className="mt-2 h-3 w-32" />
          </div>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Skeleton className="h-[340px] rounded-xl" />
        <Skeleton className="h-[340px] rounded-xl" />
        <Skeleton className="h-[340px] rounded-xl" />
        <Skeleton className="h-[340px] rounded-xl" />
        <Skeleton className="h-[340px] rounded-xl lg:col-span-2" />
      </div>
    </div>
  );
}

function SummaryCard({
  label,
  value,
  hint,
  icon: Icon,
  href,
}: {
  label: string;
  value: string;
  hint: string;
  icon: LucideIcon;
  href?: string;
}) {
  const content = (
    <>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon className="size-4" aria-hidden="true" />
        </span>
      </div>
      <p className="mt-2 truncate font-heading text-2xl font-semibold tabular-nums tracking-tight">
        {value}
      </p>
      <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="block min-w-0 rounded-xl bg-card p-4 ring-1 ring-foreground/10 transition-colors hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:p-5"
      >
        {content}
      </Link>
    );
  }

  return (
    <div className="min-w-0 rounded-xl bg-card p-4 ring-1 ring-foreground/10 sm:p-5">{content}</div>
  );
}

function OverviewContent({ data }: { data: AdminDashboardResponse }) {
  const { summary, charts } = data;
  const monthlyRequests = charts.monthlyRequests.map((point) => ({
    label: formatMonthLabel(point.month),
    count: point.count,
  }));
  const monthlyRevenue = charts.monthlyRevenue.map((point) => ({
    label: formatMonthLabel(point.month),
    revenue: point.revenue,
  }));
  const categoryData = charts.categoryDistribution.map((point) => ({
    name: point.name,
    value: point.weight,
  }));
  const recyclingData = [
    { name: "Recycled", value: charts.recycledVsNonRecycled.recycledWeight },
    { name: "Non-recycled", value: charts.recycledVsNonRecycled.nonRecycledWeight },
  ];
  const statusData = charts.statusDistribution.map((point) => ({
    label: REQUEST_STATUS_LABELS[point.status],
    status: point.status,
    count: point.count,
  }));
  const hasRecyclingData = recyclingData.some((item) => item.value > 0);
  const hasStatusData = statusData.some((item) => item.count > 0);

  const cards: Array<{
    label: string;
    value: string;
    hint: string;
    icon: LucideIcon;
    href?: string;
  }> = [
    {
      label: "Total Customers",
      value: summary.totalCustomers.toLocaleString(),
      hint: "Registered customer accounts",
      icon: Users,
      href: "/admin/customers",
    },
    {
      label: "Total Operators",
      value: summary.totalOperators.toLocaleString(),
      hint: "Operator accounts on the platform",
      icon: UserCheck,
      href: "/admin/operators",
    },
    {
      label: "Total Collection Requests",
      value: summary.totalCollectionRequests.toLocaleString(),
      hint: "All requests across every status",
      icon: ClipboardList,
    },
    {
      label: "Pending Requests",
      value: summary.pendingRequests.toLocaleString(),
      hint: "Requested or awaiting scheduling",
      icon: Clock3,
    },
    {
      label: "Scheduled Pickups",
      value: summary.scheduledPickups.toLocaleString(),
      hint: "Pickups scheduled by operators",
      icon: CalendarClock,
    },
    {
      label: "Completed Requests",
      value: summary.completedRequests.toLocaleString(),
      hint: "Requests fully processed and closed",
      icon: CheckCircle2,
    },
    {
      label: "Total Waste Collected",
      value: formatWeight(summary.totalWasteCollected),
      hint: "Actual weight recorded after pickup",
      icon: Scale,
    },
    {
      label: "Total Recycled Waste",
      value: formatWeight(summary.totalRecycledWaste),
      hint: "Recyclable weight recovered",
      icon: Recycle,
    },
    {
      label: "Total Revenue",
      value: formatCurrency(summary.totalRevenue),
      hint: "Completed payments received",
      icon: Wallet,
    },
  ];

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Admin overview"
        title="Platform Overview"
        description="Monitor customers, operators, collection activity, waste recovery, and revenue from live platform records."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => (
          <SummaryCard key={card.label} {...card} />
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard
          title="Monthly Collection Requests"
          description="Requests submitted during the last 12 months."
        >
          {monthlyRequests.length === 0 ? (
            <EmptyChart message="No collection requests have been submitted in the last 12 months." />
          ) : (
            <div className="h-[260px] w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyRequests} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
                  <XAxis
                    dataKey="label"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 12 }}
                    interval="preserveStartEnd"
                  />
                  <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
                  <Tooltip
                    cursor={{ fill: "var(--muted)" }}
                    content={<ChartTooltip valueFormatter={(value) => `${value} requests`} />}
                  />
                  <Bar
                    dataKey="count"
                    name="Requests"
                    fill="var(--chart-1)"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={40}
                    isAnimationActive={false}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </ChartCard>

        <ChartCard
          title="Monthly Revenue"
          description="Revenue from paid transactions during the last 12 months."
        >
          {monthlyRevenue.length === 0 ? (
            <EmptyChart message="No completed payments have been recorded in the last 12 months." />
          ) : (
            <div className="h-[260px] w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyRevenue} margin={{ top: 8, right: 12, left: 4, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
                  <XAxis
                    dataKey="label"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 12 }}
                    interval="preserveStartEnd"
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 12 }}
                    width={56}
                    tickFormatter={(value) => formatCurrency(Number(value))}
                  />
                  <Tooltip
                    cursor={{ stroke: "var(--border)" }}
                    content={<ChartTooltip valueFormatter={(value) => formatCurrency(value)} />}
                  />
                  <Line
                    type="monotone"
                    dataKey="revenue"
                    name="Revenue"
                    stroke="var(--chart-1)"
                    strokeWidth={2.5}
                    dot={{ r: 3, fill: "var(--chart-1)", strokeWidth: 0 }}
                    activeDot={{ r: 5 }}
                    isAnimationActive={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </ChartCard>

        <ChartCard
          title="Waste Category Distribution"
          description="Collected weight by category, using estimated weight where actual weight is not yet recorded."
        >
          {categoryData.length === 0 ? (
            <EmptyChart message="No waste category activity has been recorded yet." />
          ) : (
            <div className="space-y-3">
              <div className="h-[220px] w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={55}
                      outerRadius={90}
                      paddingAngle={2}
                      isAnimationActive={false}
                    >
                      {categoryData.map((entry, index) => (
                        <Cell key={entry.name} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip content={<ChartTooltip valueFormatter={(value) => formatWeight(value)} />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <ul className="grid gap-x-4 gap-y-1.5 text-xs sm:grid-cols-2">
                {categoryData.map((entry, index) => (
                  <li key={entry.name} className="flex min-w-0 items-center justify-between gap-2">
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        className="size-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: CHART_COLORS[index % CHART_COLORS.length] }}
                      />
                      <span className="truncate text-muted-foreground">{entry.name}</span>
                    </span>
                    <span className="shrink-0 font-medium tabular-nums">{formatWeight(entry.value)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </ChartCard>

        <ChartCard
          title="Recycled vs Non-Recycled Waste"
          description="How collected waste was divided between recycled and non-recycled weight."
        >
          {!hasRecyclingData ? (
            <EmptyChart message="Recycling totals will appear once collected waste is recorded." />
          ) : (
            <div className="space-y-3">
              <div className="h-[220px] w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={recyclingData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={55}
                      outerRadius={90}
                      paddingAngle={2}
                      isAnimationActive={false}
                    >
                      {recyclingData.map((entry, index) => (
                        <Cell key={entry.name} fill={index === 0 ? "#1f7a55" : "#f59e0b"} />
                      ))}
                    </Pie>
                    <Tooltip content={<ChartTooltip valueFormatter={(value) => formatWeight(value)} />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <ul className="grid gap-1.5 text-xs sm:grid-cols-2">
                {recyclingData.map((entry, index) => (
                  <li key={entry.name} className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2">
                      <span
                        className="size-2.5 rounded-full"
                        style={{ backgroundColor: index === 0 ? "#1f7a55" : "#f59e0b" }}
                      />
                      <span className="text-muted-foreground">{entry.name}</span>
                    </span>
                    <span className="font-medium tabular-nums">{formatWeight(entry.value)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </ChartCard>

        <ChartCard
          title="Collection Request Status Distribution"
          description="Number of collection requests in each workflow status."
          className="lg:col-span-2"
        >
          {!hasStatusData ? (
            <EmptyChart message="Request status counts will appear once customers submit requests." />
          ) : (
            <div className="h-[300px] w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={statusData}
                  layout="vertical"
                  margin={{ top: 4, right: 16, left: 8, bottom: 4 }}
                >
                  <CartesianGrid horizontal={false} stroke="var(--border)" strokeDasharray="3 3" />
                  <XAxis
                    type="number"
                    allowDecimals={false}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 12 }}
                  />
                  <YAxis
                    type="category"
                    dataKey="label"
                    width={112}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 12 }}
                  />
                  <Tooltip
                    cursor={{ fill: "var(--muted)" }}
                    content={<ChartTooltip valueFormatter={(value) => `${value} requests`} />}
                  />
                  <Bar dataKey="count" name="Requests" radius={[0, 6, 6, 0]} maxBarSize={22} isAnimationActive={false}>
                    {statusData.map((entry) => (
                      <Cell key={entry.status} fill={STATUS_COLORS[entry.status]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </ChartCard>
      </div>
    </div>
  );
}

export function AdminOverview() {
  const dashboardQuery = useQuery({
    queryKey: ["admin-dashboard"],
    queryFn: fetchAdminDashboard,
  });

  if (dashboardQuery.isPending) {
    return <OverviewSkeleton />;
  }

  if (dashboardQuery.isError) {
    return (
      <div className="space-y-6">
        <DashboardPageHeader
          eyebrow="Admin overview"
          title="Platform Overview"
          description="Monitor customers, operators, collection activity, waste recovery, and revenue from live platform records."
        />
        <div className="rounded-xl bg-card ring-1 ring-foreground/10">
          <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
            <CircleAlert className="size-6 text-destructive" aria-hidden="true" />
            <p className="font-heading text-lg font-semibold">Unable to load the dashboard</p>
            <p className="max-w-md text-sm text-muted-foreground">
              {dashboardQuery.error instanceof Error
                ? dashboardQuery.error.message
                : "Something went wrong while fetching the platform overview."}
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                void dashboardQuery.refetch();
              }}
            >
              <RefreshCw aria-hidden="true" />
              Try again
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (!dashboardQuery.data) {
    return null;
  }

  return <OverviewContent data={dashboardQuery.data} />;
}
