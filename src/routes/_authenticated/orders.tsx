import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/site/PageHeader";
import { EmptyState } from "@/components/site/EmptyState";
import { DemoBadge } from "@/components/site/DemoBadge";
import { OrderStatusBadge } from "@/components/site/OrderStatusBadge";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { ORDER_SELECT } from "@/lib/queries";
import { formatDate, formatINR, PAYMENT_LABELS } from "@/lib/constants";
import { cn } from "@/lib/utils";

type OrdersSearch = { placed?: string };

export const Route = createFileRoute("/_authenticated/orders")({
  validateSearch: (s: Record<string, unknown>): OrdersSearch =>
    typeof s["placed"] === "string" && s["placed"] ? { placed: s["placed"] } : {},
  head: () => ({
    meta: [
      { title: "My Orders — LocalBiz Portal" },
      { name: "description", content: "See your order history, order status and payment details." },
      { property: "og:title", content: "My Orders — LocalBiz Portal" },
      { property: "og:description", content: "Your order history on LocalBiz Portal." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: OrdersPage,
});

function OrdersPage() {
  const { placed } = Route.useSearch();
  const { user } = useAuth();
  const placedIds = placed?.split(",") ?? [];
  const { data: orders, isLoading } = useQuery({
    queryKey: ["my-orders", user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orders")
        .select(ORDER_SELECT)
        .eq("customer_id", user!.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  return (
    <>
      <PageHeader eyebrow="Order history" title="My orders" description="Track every order you have placed with local shops." />
      <div className="container-page py-10">
        {placedIds.length > 0 && (
          <div className="card-surface mb-8 flex flex-col items-start gap-4 border-success/30 bg-success-soft p-6 sm:flex-row sm:items-center">
            <CheckCircle2 className="size-10 shrink-0 text-success" />
            <div className="flex-1">
              <h2 className="text-xl font-bold text-navy">Order confirmed!</h2>
              <p className="text-sm text-muted-foreground">
                {placedIds.length} order{placedIds.length > 1 ? "s were" : " was"} sent to the shop{placedIds.length > 1 ? "s" : ""}. Order ID{placedIds.length > 1 ? "s" : ""}:{" "}
                <span className="font-mono text-foreground">{placedIds.map((id) => `#${id.slice(0, 8).toUpperCase()}`).join(", ")}</span>
              </p>
            </div>
            <Button asChild variant="outline"><Link to="/marketplace">Continue shopping</Link></Button>
          </div>
        )}
        {isLoading ? (
          <div className="grid gap-4">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-40 rounded-xl" />)}</div>
        ) : !orders?.length ? (
          <EmptyState icon={Package} title="No orders yet" description="When you place an order, it will appear here." action={<Button asChild><Link to="/marketplace">Start shopping</Link></Button>} />
        ) : (
          <div className="grid gap-4">
            {orders.map((o) => (
              <article key={o.id} className={cn("card-surface overflow-hidden", placedIds.includes(o.id) && "ring-2 ring-success")}>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b bg-muted/60 px-5 py-3 text-sm">
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
                    <span className="font-mono font-semibold text-navy">#{o.id.slice(0, 8).toUpperCase()}</span>
                    <span className="text-muted-foreground">{formatDate(o.created_at)}</span>
                    <span className="text-muted-foreground">{o.businesses?.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {o.is_demo && <DemoBadge label="Demo order" />}
                    <OrderStatusBadge status={o.status} />
                  </div>
                </div>
                <div className="grid gap-4 p-5 md:grid-cols-3">
                  <ul className="grid gap-1 text-sm md:col-span-2">
                    {o.order_items.map((it) => (
                      <li key={it.id} className="flex justify-between gap-3">
                        <span>{it.quantity} × {it.product_name}</span>
                        <span className="text-muted-foreground">{formatINR(Number(it.unit_price) * it.quantity)}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="text-sm md:text-right">
                    <p className="font-display text-xl font-bold text-navy">{formatINR(o.total)}</p>
                    <p className="text-muted-foreground">{PAYMENT_LABELS[o.payment_method]}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{o.address}, {o.city} {o.pincode}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
