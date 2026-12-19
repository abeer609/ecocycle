"use client";

import { useQuery } from "@tanstack/react-query";
import {
  CalendarClock,
  CheckCircle2,
  CircleAlert,
  ClipboardList,
  PackageCheck,
  RefreshCw,
  UserPlus,
  type LucideIcon,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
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
import { REQUEST_STATUS_LABELS, type RequestStatus } from "@/lib/constants";
import { fetchOperatorDashboard, type OperatorDashboardResponse } from "@/lib/operator-api";
import { formatWeight } from "@/lib/format";
import { cn } from "@/lib/utils";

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

const CATEGORY_COLORS = [
  "#1f7a55",
  "#2f9e7a",
  "#3b82f6",
  "#f59e0b",
  "#8b5cf6",
  "#06b6d4",
  "#ef4444",
  "#64748b",
];

interface ChartTooltipItem {
  name?: string | number;
  value?: number | string;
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

function EmptyChart({ message, className }: { message: string; className?: string }) {
  return (
    <div
      className={cn(
        "flex h-[250px] flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-muted/20 px-4 text-center",
        className,
      )}
    >
      <p className="max-w-xs text-sm text-muted-foreground">{message}</p>
    </div>
  );
}

function SummaryCard({
  label,
  value,
  hint,
  icon: Icon,
}: {
  label: string;
  value: number;
  hint: string;
  icon: LucideIcon;
}) {
  return (
    <div className="min-w-0 rounded-xl bg-card p-4 ring-1 ring-foreground/10 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon className="size-4" aria-hidden="true" />
        </span>
      </div>
      <p className="mt-2 font-heading text-2xl font-semibold tabular-nums tracking-tight">
        {value.toLocaleString()}
      </p>
      <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}

function OverviewSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading operator overview">
      <div className="space-y-2 border-b border-border/60 pb-6">
        <Skeleton className="h-3 w-28" />
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {Array.from({ length: 5 }).map((_, index) => (
          <div key={index} className="rounded-xl bg-card p-5 ring-1 ring-foreground/10">
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="size-9 rounded-lg" />
            </div>
            <Skeleton className="mt-3 h-8 w-16" />
            <Skeleton className="mt-2 h-3 w-28" />
          </div>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Skeleton className="h-[360px] rounded-xl" />
        <Skeleton className="h-[360px] rounded-xl" />
        <Skeleton className="h-[360px] rounded-xl lg:col-span-2" />
      </div>
    </div>
  );
}

function OverviewContent({ data }: { data: OperatorDashboardResponse }) {
  const { summary, charts } = data;
  const statusData = charts.statusDistribution
    .filter((point) => point.count > 0)
    .map((point) => ({
      label: REQUEST_STATUS_LABELS[point.status],
      status: point.status,
      count: point.count,
    }));
  const categoryData = charts.categoryDistribution.map((point) => ({
    name: point.name,
    value: point.weight,
  }));
  const monthlyWeight = charts.monthlyCollectedWeight.map((point) => ({
    label: formatMonthLabel(point.month),
    weight: point.weight,
  }));

  const cards = [
    {
      label: "Total Assigned Requests",
      value: summary.totalAssignedRequests,
      hint: "All requests assigned to you",
      icon: ClipboardList,
    },
    {
      label: "New Assigned Requests",
      value: summary.newAssignedRequests,
      hint: "Approved and awaiting scheduling",
      icon: UserPlus,
    },
    {
      label: "Scheduled Pickups",
      value: summary.scheduledPickups,
      hint: "Pickup confirmed, collection pending",
      icon: CalendarClock,
    },
    {
      label: "Collected Requests",
      value: summary.collectedRequests,
      hint: "Collected or in later stages",
      icon: PackageCheck,
    },
    {
      label: "Completed Requests",
      value: summary.completedRequests,
      hint: "Recycling complete and closed",
      icon: CheckCircle2,
    },
  ];

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Operator overview"
        title="My Collection Workload"
        description="Track your assigned requests, scheduled pickups, collected waste, and recycling progress."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {cards.map((card) => (
          <SummaryCard key={card.label} {...card} />
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard
          title="Collection Statistics"
          description="Your assigned requests grouped by their current workflow status."
        >
          {statusData.length === 0 ? (
            <EmptyChart message="Collection statistics will appear once requests are assigned to you." />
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

        <ChartCard
          title="Waste Category Distribution"
          description="Collected or estimated weight by waste category across your assigned requests."
        >
          {categoryData.length === 0 ? (
            <EmptyChart message="Waste category totals will appear once requests are assigned to you." />
          ) : (
            <div className="space-y-3">
              <div className="h-[210px] w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={52}
                      outerRadius={86}
                      paddingAngle={2}
                      isAnimationActive={false}
                    >
                      {categoryData.map((entry, index) => (
                        <Cell key={entry.name} fill={CATEGORY_COLORS[index % CATEGORY_COLORS.length]} />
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
                        style={{ backgroundColor: CATEGORY_COLORS[index % CATEGORY_COLORS.length] }}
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
          title="Total Collected Waste Weight"
          description="Actual collected weight recorded across your completed pickups."
          className="lg:col-span-2"
        >
          <div className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2 rounded-lg bg-secondary/40 px-4 py-3">
              <span className="text-sm text-muted-foreground">Total collected waste</span>
              <span className="font-heading text-2xl font-semibold tabular-nums text-primary">
                {formatWeight(charts.totalCollectedWeight)}
              </span>
            </div>
            {monthlyWeight.length === 0 ? (
              <EmptyChart
                message="Collected weight by month will appear after you record actual weights at pickup."
                className="h-[200px]"
              />
            ) : (
              <div className="h-[220px] w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyWeight} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
                    <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
                    <XAxis
                      dataKey="label"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 12 }}
                      interval="preserveStartEnd"
                    />
                    <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12 }} width={44} />
                    <Tooltip
                      cursor={{ fill: "var(--muted)" }}
                      content={<ChartTooltip valueFormatter={(value) => formatWeight(value)} />}
                    />
                    <Bar
                      dataKey="weight"
                      name="Collected weight"
                      fill="var(--chart-1)"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={44}
                      isAnimationActive={false}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </ChartCard>
      </div>
    </div>
  );
}

export function OperatorOverview() {
  const dashboardQuery = useQuery({
    queryKey: ["operator-dashboard"],
    queryFn: fetchOperatorDashboard,
  });

  if (dashboardQuery.isPending) {
    return <OverviewSkeleton />;
  }

  if (dashboardQuery.isError) {
    return (
      <div className="space-y-6">
        <DashboardPageHeader
          eyebrow="Operator overview"
          title="My Collection Workload"
          description="Track your assigned requests, scheduled pickups, collected waste, and recycling progress."
        />
        <div className="rounded-xl bg-card ring-1 ring-foreground/10">
          <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
            <CircleAlert className="size-6 text-destructive" aria-hidden="true" />
            <p className="font-heading text-lg font-semibold">Unable to load your overview</p>
            <p className="max-w-md text-sm text-muted-foreground">
              {dashboardQuery.error instanceof Error
                ? dashboardQuery.error.message
                : "Something went wrong while fetching your operator overview."}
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
