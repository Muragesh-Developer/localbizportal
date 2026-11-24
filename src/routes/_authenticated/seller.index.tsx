import { useMemo } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Eye, IndianRupee, Loader2, Package, PackagePlus, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/site/StatCard";
import { DemoBadge } from "@/components/site/DemoBadge";
import { OrderStatusBadge } from "@/components/site/OrderStatusBadge";
import { ChartCard, RevenueAreaChart, TopProductsChart } from "@/components/analytics/Charts";
import { NoBusiness } from "@/components/seller/NoBusiness";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { useAnalyticsData, useMyBusinesses } from "@/lib/use-analytics-data";
import { countedOrders, monthlySales, summarize, topProducts } from "@/lib/analytics";
import { formatDate, formatINR } from "@/lib/constants";

export const Route = createFileRoute("/_authenticated/seller/")({
  component: SellerOverview,
});

function SellerOverview() {
  const { user } = useAuth();
  const businesses = useMyBusinesses(user?.id);
  const ids = (businesses.data ?? []).map((b) => b.id);
  const analytics = useAnalyticsData({ kind: "seller", businessIds: ids });
  const productCount = useQuery({
    queryKey: ["seller-product-count", ids.join(",")],
    enabled: ids.length > 0,
    queryFn: async () => {
      const { count } = await supabase.from("products").select("id", { count: "exact", head: true }).in("business_id", ids);
      return count ?? 0;
    },
  });

  const now = useMemo(() => new Date(), []);
  const stats = useMemo(() => {
    if (!analytics.data) return null;
    const { orders, views } = analytics.data;
    return {
      summary: summarize(orders, views),
      monthly: monthlySales(orders, now),
      top: topProducts(orders, 5),
      recent: [...orders].reverse().slice(0, 5),
      pending: orders.filter((o) => o.status === "pending").length,
      delivered: countedOrders(orders).filter((o) => o.status === "delivered").length,
      hasDemo: orders.some((o) => o.is_demo),
    };
  }, [analytics.data, now]);

  if (businesses.isLoading) return <Loader2 className="mx-auto size-6 animate-spin text-muted-foreground" />;
  if (!ids.length) return <NoBusiness />;

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          Managing <strong className="text-foreground">{ids.length}</strong> shop{ids.length > 1 ? "s" : ""}: {businesses.data?.map((b) => b.name).join(", ")}
        </p>
        <div className="flex items-center gap-2">
          {stats?.hasDemo && <DemoBadge label="Includes demo data" />}
          <Button asChild size="sm"><Link to="/seller/products"><PackagePlus /> Add product</Link></Button>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total sales" value={formatINR(stats?.summary.revenue ?? 0)} icon={IndianRupee} hint={`${stats?.delivered ?? 0} orders delivered`} />
        <StatCard label="Orders" value={stats?.summary.orders ?? 0} icon={ShoppingBag} tone="violet" hint={`${stats?.pending ?? 0} waiting for action`} />
        <StatCard label="Customer visits" value={stats?.summary.views ?? 0} icon={Eye} tone="success" hint="Product page views" />
        <StatCard label="Products listed" value={productCount.data ?? 0} icon={Package} tone="warning" hint="Across all your shops" />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard title="Monthly sales" subtitle="Last 6 months">
          <RevenueAreaChart data={stats?.monthly ?? []} />
        </ChartCard>
        <ChartCard title="Popular products" subtitle="By units sold">
          {stats?.top.length ? <TopProductsChart data={stats.top} /> : <div className="grid h-full place-items-center text-sm text-muted-foreground">No sales yet</div>}
        </ChartCard>
      </div>
      <div className="card-surface overflow-hidden">
        <div className="flex items-center justify-between border-b px-5 py-4">
          <h3 className="font-semibold text-navy">Recent orders</h3>
          <Button asChild variant="ghost" size="sm"><Link to="/seller/orders">View all <ArrowRight /></Link></Button>
        </div>
        {stats?.recent.length ? (
          <ul className="divide-y">
            {stats.recent.map((o) => (
              <li key={o.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 text-sm">
                <div>
                  <p className="font-medium text-navy">{o.customer_name}</p>
                  <p className="text-xs text-muted-foreground">#{o.id.slice(0, 8).toUpperCase()} · {formatDate(o.created_at)} · {o.order_items.length} item(s)</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold">{formatINR(o.total)}</span>
                  <OrderStatusBadge status={o.status} />
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-5 py-8 text-center text-sm text-muted-foreground">No orders yet.</p>
        )}
      </div>
    </div>
  );
}
