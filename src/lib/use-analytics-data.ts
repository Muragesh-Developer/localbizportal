import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { AnalyticsOrder } from "./analytics";

/**
 * Loads orders and product views for analytics.
 * - seller scope: only the given shops
 * - platform scope (admin): all shops
 * Database security rules make sure nobody can read data they are not allowed to see.
 */
export function useAnalyticsData(scope: { kind: "seller"; businessIds: string[] } | { kind: "platform" }, enabled = true) {
  const ids = scope.kind === "seller" ? scope.businessIds : [];
  return useQuery({
    queryKey: ["analytics", scope.kind, ids.join(",")],
    enabled: enabled && (scope.kind === "platform" || ids.length > 0),
    queryFn: async () => {
      let ordersQ = supabase
        .from("orders")
        .select("id, created_at, total, status, customer_id, customer_name, is_demo, business_id, order_items(product_name, category, unit_price, quantity)")
        .order("created_at", { ascending: true })
        .limit(1000);
      let viewsQ = supabase.from("product_views").select("created_at, product_id").limit(1000);
      if (scope.kind === "seller") {
        ordersQ = ordersQ.in("business_id", ids);
        viewsQ = viewsQ.in("business_id", ids);
      }
      const [orders, views] = await Promise.all([ordersQ, viewsQ]);
      if (orders.error) throw orders.error;
      if (views.error) throw views.error;
      return { orders: orders.data as AnalyticsOrder[], views: views.data };
    },
  });
}

export function useMyBusinesses(userId: string | undefined) {
  return useQuery({
    queryKey: ["my-businesses", userId],
    enabled: Boolean(userId),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("businesses")
        .select("*")
        .eq("owner_id", userId!)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data;
    },
  });
}
