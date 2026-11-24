import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, MapPin, Phone, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyState } from "@/components/site/EmptyState";
import { DemoBadge } from "@/components/site/DemoBadge";
import { OrderStatusBadge } from "@/components/site/OrderStatusBadge";
import { NoBusiness } from "@/components/seller/NoBusiness";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { useMyBusinesses } from "@/lib/use-analytics-data";
import { ORDER_SELECT } from "@/lib/queries";
import { ORDER_STATUSES, formatDate, formatINR, PAYMENT_LABELS } from "@/lib/constants";

export const Route = createFileRoute("/_authenticated/seller/orders")({
  component: SellerOrders,
});

function SellerOrders() {
  const { user } = useAuth();
  const businesses = useMyBusinesses(user?.id);
  const ids = (businesses.data ?? []).map((b) => b.id);
  const qc = useQueryClient();
  const [filter, setFilter] = useState<string>("all");

  const orders = useQuery({
    queryKey: ["seller-orders", ids.join(",")],
    enabled: ids.length > 0,
    queryFn: async () => {
      const { data, error } = await supabase.from("orders").select(ORDER_SELECT).in("business_id", ids).order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const updateStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase.from("orders").update({ status }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: (_, v) => {
      toast.success(`Order marked as ${v.status}`);
      void qc.invalidateQueries();
    },
    onError: (e) => toast.error(e.message),
  });

  if (businesses.isLoading) return <Loader2 className="mx-auto size-6 animate-spin text-muted-foreground" />;
  if (!ids.length) return <NoBusiness />;

  const all = orders.data ?? [];
  const list = filter === "all" ? all : all.filter((o) => o.status === filter);
  const count = (s: string) => all.filter((o) => o.status === s).length;

  return (
    <div className="grid gap-5">
      <Tabs value={filter} onValueChange={setFilter}>
        <TabsList className="h-auto flex-wrap">
          <TabsTrigger value="all">All ({all.length})</TabsTrigger>
          {ORDER_STATUSES.map((s) => (
            <TabsTrigger key={s} value={s} className="capitalize">{s} ({count(s)})</TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      {orders.isLoading ? (
        <Loader2 className="mx-auto size-6 animate-spin text-muted-foreground" />
      ) : list.length === 0 ? (
        <EmptyState icon={ShoppingBag} title="No orders here" description="Orders from customers will appear in this list." />
      ) : (
        <div className="grid gap-4">
          {list.map((o) => (
            <article key={o.id} className="card-surface p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm font-semibold text-navy">#{o.id.slice(0, 8).toUpperCase()}</span>
                    <OrderStatusBadge status={o.status} />
                    {o.is_demo && <DemoBadge label="Demo order" />}
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{formatDate(o.created_at)} · {o.businesses?.name} · {PAYMENT_LABELS[o.payment_method]}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-display text-lg font-bold text-navy">{formatINR(o.total)}</span>
                  <Select value={o.status} onValueChange={(status) => updateStatus.mutate({ id: o.id, status })}>
                    <SelectTrigger className="w-36" aria-label="Update order status"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {ORDER_STATUSES.map((s) => <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="mt-4 grid gap-4 border-t pt-4 md:grid-cols-2">
                <ul className="grid gap-1 text-sm">
                  {o.order_items.map((it) => (
                    <li key={it.id} className="flex justify-between gap-3">
                      <span>{it.quantity} × {it.product_name}</span>
                      <span className="text-muted-foreground">{formatINR(Number(it.unit_price) * it.quantity)}</span>
                    </li>
                  ))}
                </ul>
                <div className="grid content-start gap-1 text-sm text-muted-foreground md:text-right">
                  <p className="font-medium text-foreground">{o.customer_name}</p>
                  <p className="flex items-center gap-1.5 md:justify-end"><Phone className="size-3.5" /> {o.customer_phone}</p>
                  <p className="flex items-center gap-1.5 md:justify-end"><MapPin className="size-3.5" /> {o.address}, {o.city} {o.pincode}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
