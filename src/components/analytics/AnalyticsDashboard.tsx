import { useMemo } from "react";
import { ArrowDownRight, ArrowUpRight, BarChart3, Eye, IndianRupee, Loader2, ShoppingBag, Users } from "lucide-react";
import { StatCard } from "@/components/site/StatCard";
import { DemoBadge } from "@/components/site/DemoBadge";
import { EmptyState } from "@/components/site/EmptyState";
import {
  categorySales,
  customerActivity,
  growthComparison,
  monthlySales,
  summarize,
  topProducts,
  weeklySales,
  type AnalyticsOrder,
  type AnalyticsView,
} from "@/lib/analytics";
import { formatINR } from "@/lib/constants";
import { cn } from "@/lib/utils";
import {
  ActivityChart,
  CategoryPieChart,
  ChartCard,
  GrowthChart,
  RevenueAreaChart,
  TopProductsChart,
  WeeklyBarChart,
} from "./Charts";

export function AnalyticsDashboard({
  data,
  loading,
}: {
  data: { orders: AnalyticsOrder[]; views: AnalyticsView[] } | undefined;
  loading: boolean;
}) {
  const now = useMemo(() => new Date(), []);
  const computed = useMemo(() => {
    if (!data) return null;
    return {
      summary: summarize(data.orders, data.views),
      monthly: monthlySales(data.orders, now),
      weekly: weeklySales(data.orders, now),
      top: topProducts(data.orders),
      categories: categorySales(data.orders),
      activity: customerActivity(data.orders, data.views, now),
      growth: growthComparison(data.orders, now),
      hasDemo: data.orders.some((o) => o.is_demo),
    };
  }, [data, now]);

  if (loading) {
    return <div className="grid min-h-64 place-items-center text-muted-foreground"><Loader2 className="size-6 animate-spin" /></div>;
  }
  if (!computed) {
    return <EmptyState icon={BarChart3} title="No analytics yet" description="Analytics appear once your shop has products and orders." />;
  }
  const { summary, monthly, weekly, top, categories, activity, growth, hasDemo } = computed;

  return (
    <div className="grid gap-6">
      {hasDemo && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-warning/40 bg-warning-soft px-4 py-3 text-sm">
          <DemoBadge label="Demo data" />
          <span>These charts include simulated sample orders and views from the demo Vijayapura businesses. New real orders are added automatically.</span>
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total revenue" value={formatINR(summary.revenue)} icon={IndianRupee} hint={`Avg. order ${formatINR(summary.avgOrderValue)} · excludes cancelled`} />
        <StatCard label="Total orders" value={summary.orders} icon={ShoppingBag} tone="violet" hint="All orders received" />
        <StatCard label="Total customers" value={summary.customers} icon={Users} tone="success" hint="Unique buyers" />
        <StatCard label="Product views" value={summary.views} icon={Eye} tone="warning" hint={`${summary.conversionRate}% of views became orders`} />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard title="Monthly sales" subtitle="Revenue over the last 6 months">
          <RevenueAreaChart data={monthly} />
        </ChartCard>
        <ChartCard title="Weekly sales" subtitle="Revenue in each of the last 8 weeks">
          <WeeklyBarChart data={weekly} />
        </ChartCard>
        <ChartCard title="Most popular products" subtitle="By units sold">
          {top.length ? <TopProductsChart data={top} /> : <Empty />}
        </ChartCard>
        <ChartCard title="Category-wise sales" subtitle="Share of revenue by category">
          {categories.length ? <CategoryPieChart data={categories} /> : <Empty />}
        </ChartCard>
        <ChartCard title="Customer activity" subtitle="Daily product views and orders · last 30 days" className="lg:col-span-2">
          <ActivityChart data={activity} />
        </ChartCard>
      </div>
      <div className="grid gap-6 lg:grid-cols-5">
        <ChartCard title="Sales growth comparison" subtitle="Last 30 days vs previous 30 days" className="lg:col-span-3">
          <GrowthChart data={growth.rows} />
        </ChartCard>
        <div className="card-surface p-5 lg:col-span-2">
          <h3 className="text-base font-semibold text-navy">Growth summary</h3>
          <p className="text-xs text-muted-foreground">Change compared with the previous 30 days</p>
          <ul className="mt-4 grid gap-3">
            {growth.rows.map((r) => {
              const up = r.change >= 0;
              return (
                <li key={r.metric} className="flex items-center justify-between rounded-xl bg-muted p-4">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">{r.metric}</p>
                    <p className="font-display text-lg font-bold text-navy">
                      {r.metric.startsWith("Revenue") ? formatINR(r.current) : r.current}
                      <span className="ml-2 text-xs font-normal text-muted-foreground">
                        vs {r.metric.startsWith("Revenue") ? formatINR(r.previous) : r.previous}
                      </span>
                    </p>
                  </div>
                  <span className={cn("flex items-center gap-1 rounded-full px-2.5 py-1 text-sm font-semibold", up ? "bg-success-soft text-success" : "bg-destructive/10 text-destructive")}>
                    {up ? <ArrowUpRight className="size-4" /> : <ArrowDownRight className="size-4" />}
                    {Math.abs(r.change)}%
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}

function Empty() {
  return <div className="grid h-full place-items-center text-sm text-muted-foreground">No sales yet</div>;
}
