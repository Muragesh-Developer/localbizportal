import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader } from "@/components/site/PageHeader";
import { RoleGate } from "@/components/site/RoleGate";
import { AnalyticsDashboard } from "@/components/analytics/AnalyticsDashboard";
import { useAuth } from "@/lib/auth";
import { useAnalyticsData, useMyBusinesses } from "@/lib/use-analytics-data";

export const Route = createFileRoute("/_authenticated/analytics")({
  head: () => ({
    meta: [
      { title: "Market Analytics Dashboard — LocalBiz Portal" },
      { name: "description", content: "Revenue, orders, customers, product views, monthly and weekly sales, best-sellers and category trends." },
      { property: "og:title", content: "Market Analytics Dashboard — LocalBiz Portal" },
      { property: "og:description", content: "Interactive business analytics for local sellers." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <RoleGate allow={["seller", "admin"]} title="Seller or admin">
      <AnalyticsPage />
    </RoleGate>
  ),
});

function AnalyticsPage() {
  const { user, isAdmin, isSeller } = useAuth();
  const [scope, setScope] = useState<"seller" | "platform">(isSeller ? "seller" : "platform");
  const businesses = useMyBusinesses(user?.id);
  const businessIds = (businesses.data ?? []).map((b) => b.id);
  const sellerData = useAnalyticsData({ kind: "seller", businessIds }, scope === "seller");
  const platformData = useAnalyticsData({ kind: "platform" }, scope === "platform" && isAdmin);
  const active = scope === "seller" ? sellerData : platformData;

  return (
    <>
      <PageHeader
        eyebrow="Market analytics"
        title={scope === "seller" ? "Your business performance" : "Platform-wide market analytics"}
        description="All numbers are calculated from orders and product views stored in the portal."
        actions={
          isAdmin && isSeller ? (
            <Tabs value={scope} onValueChange={(v) => setScope(v as "seller" | "platform")}>
              <TabsList>
                <TabsTrigger value="seller">My shops</TabsTrigger>
                <TabsTrigger value="platform">Whole platform</TabsTrigger>
              </TabsList>
            </Tabs>
          ) : undefined
        }
      />
      <div className="container-page py-10">
        <AnalyticsDashboard
          data={scope === "seller" && businessIds.length === 0 && !businesses.isLoading ? undefined : active.data}
          loading={businesses.isLoading || (active.isLoading && active.fetchStatus !== "idle")}
        />
      </div>
    </>
  );
}
