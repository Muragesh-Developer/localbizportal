import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Activity, BarChart3, Building2, Flag, FlagOff, Loader2, Package, Search, ShoppingBag, Trash2, Users } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PageHeader } from "@/components/site/PageHeader";
import { RoleGate } from "@/components/site/RoleGate";
import { StatCard } from "@/components/site/StatCard";
import { DemoBadge } from "@/components/site/DemoBadge";
import { ProductImage } from "@/components/site/ProductImage";
import { OrderStatusBadge } from "@/components/site/OrderStatusBadge";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { useAuth, type AppRole } from "@/lib/auth";
import { categoryLabel, formatDate, formatINR } from "@/lib/constants";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Admin Dashboard — LocalBiz Portal" },
      { name: "description", content: "Administrator tools: users, businesses, product listings, orders and platform activity." },
      { property: "og:title", content: "Admin Dashboard — LocalBiz Portal" },
      { property: "og:description", content: "Administrator tools for LocalBiz Portal." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <RoleGate allow={["admin"]} title="Administrator">
      <AdminPage />
    </RoleGate>
  ),
});

function useAdminData() {
  return useQuery({
    queryKey: ["admin-data"],
    queryFn: async () => {
      const [profiles, roles, businesses, products, orders, views] = await Promise.all([
        supabase.from("profiles").select("*").order("created_at", { ascending: false }),
        supabase.from("user_roles").select("user_id, role"),
        supabase.from("businesses").select("*").order("created_at", { ascending: false }),
        supabase.from("products").select("*, businesses(name)").order("created_at", { ascending: false }),
        supabase.from("orders").select("*, businesses(name), order_items(id)").order("created_at", { ascending: false }).limit(500),
        supabase.from("product_views").select("id", { count: "exact", head: true }),
      ]);
      for (const r of [profiles, roles, businesses, products, orders]) if (r.error) throw r.error;
      return {
        profiles: profiles.data ?? [],
        roles: roles.data ?? [],
        businesses: businesses.data ?? [],
        products: products.data ?? [],
        orders: orders.data ?? [],
        views: views.count ?? 0,
      };
    },
  });
}

function AdminPage() {
  const { data, isLoading } = useAdminData();
  const [tab, setTab] = useState("overview");

  return (
    <>
      <PageHeader
        eyebrow="Administrator"
        title="Admin dashboard"
        description="Monitor users, businesses, listings and orders across the platform."
        actions={<Button asChild variant="outline"><Link to="/analytics"><BarChart3 /> Platform analytics</Link></Button>}
      />
      <div className="container-page py-8">
        {isLoading || !data ? (
          <Loader2 className="mx-auto size-6 animate-spin text-muted-foreground" />
        ) : (
          <Tabs value={tab} onValueChange={setTab}>
            <TabsList className="h-auto flex-wrap">
              <TabsTrigger value="overview"><Activity className="size-4" /> Overview</TabsTrigger>
              <TabsTrigger value="users"><Users className="size-4" /> Users ({data.profiles.length})</TabsTrigger>
              <TabsTrigger value="businesses"><Building2 className="size-4" /> Businesses ({data.businesses.length})</TabsTrigger>
              <TabsTrigger value="products"><Package className="size-4" /> Listings ({data.products.length})</TabsTrigger>
              <TabsTrigger value="orders"><ShoppingBag className="size-4" /> Orders ({data.orders.length})</TabsTrigger>
            </TabsList>
            <TabsContent value="overview" className="mt-6"><Overview data={data} /></TabsContent>
            <TabsContent value="users" className="mt-6"><UsersTab data={data} /></TabsContent>
            <TabsContent value="businesses" className="mt-6"><BusinessesTab businesses={data.businesses} /></TabsContent>
            <TabsContent value="products" className="mt-6"><ProductsTab products={data.products} /></TabsContent>
            <TabsContent value="orders" className="mt-6"><OrdersTab orders={data.orders} /></TabsContent>
          </Tabs>
        )}
      </div>
    </>
  );
}

type AdminData = NonNullable<ReturnType<typeof useAdminData>["data"]>;

function Overview({ data }: { data: AdminData }) {
  const revenue = data.orders.filter((o) => o.status !== "cancelled").reduce((s, o) => s + Number(o.total), 0);
  const flagged = data.products.filter((p) => p.is_flagged).length;
  const sellers = data.roles.filter((r) => r.role === "seller").length;
  const feed = useMemo(() => {
    const items = [
      ...data.orders.slice(0, 8).map((o) => ({ at: o.created_at, text: `${o.customer_name} ordered from ${o.businesses?.name ?? "a shop"} · ${formatINR(o.total)}`, icon: ShoppingBag })),
      ...data.profiles.slice(0, 5).map((p) => ({ at: p.created_at, text: `${p.full_name || p.email} joined the platform`, icon: Users })),
      ...data.businesses.slice(0, 5).map((b) => ({ at: b.created_at, text: `${b.name} registered as a business`, icon: Building2 })),
    ];
    return items.sort((a, b) => +new Date(b.at) - +new Date(a.at)).slice(0, 10);
  }, [data]);

  return (
    <div className="grid gap-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Registered users" value={data.profiles.length} icon={Users} hint={`${sellers} sellers`} />
        <StatCard label="Businesses" value={data.businesses.length} icon={Building2} tone="violet" hint={`${data.businesses.filter((b) => b.is_demo).length} demo businesses`} />
        <StatCard label="Product listings" value={data.products.length} icon={Package} tone="warning" hint={`${flagged} flagged`} />
        <StatCard label="Platform revenue" value={formatINR(revenue)} icon={ShoppingBag} tone="success" hint={`${data.orders.length} orders · ${data.views} views`} />
      </div>
      <div className="card-surface p-5">
        <h3 className="font-semibold text-navy">Recent platform activity</h3>
        <ul className="mt-4 grid gap-3">
          {feed.map((f, i) => (
            <li key={i} className="flex items-start gap-3 text-sm">
              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary"><f.icon className="size-4" /></span>
              <div>
                <p className="text-foreground">{f.text}</p>
                <p className="text-xs text-muted-foreground">{formatDate(f.at)}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function UsersTab({ data }: { data: AdminData }) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const rolesOf = (id: string) => data.roles.filter((r) => r.user_id === id).map((r) => r.role as AppRole);
  const toggle = useMutation({
    mutationFn: async ({ userId, role, has }: { userId: string; role: AppRole; has: boolean }) => {
      const res = has
        ? await supabase.from("user_roles").delete().eq("user_id", userId).eq("role", role)
        : await supabase.from("user_roles").insert({ user_id: userId, role });
      if (res.error) throw res.error;
    },
    onSuccess: () => {
      toast.success("Role updated");
      void qc.invalidateQueries({ queryKey: ["admin-data"] });
    },
    onError: (e) => toast.error(e.message),
  });
  const list = data.profiles.filter((p) => `${p.full_name} ${p.email}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="grid gap-4">
      <SearchBox value={q} onChange={setQ} placeholder="Search users by name or email" />
      <div className="card-surface overflow-x-auto">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="border-b bg-muted/60 text-left text-xs uppercase tracking-wider text-muted-foreground">
            <tr><th className="px-4 py-3">User</th><th className="px-4 py-3">Joined</th><th className="px-4 py-3">Roles</th><th className="px-4 py-3 text-right">Manage roles</th></tr>
          </thead>
          <tbody className="divide-y">
            {list.map((p) => {
              const r = rolesOf(p.id);
              return (
                <tr key={p.id}>
                  <td className="px-4 py-3"><p className="font-medium text-navy">{p.full_name || "—"}</p><p className="text-xs text-muted-foreground">{p.email}</p></td>
                  <td className="px-4 py-3 text-muted-foreground">{formatDate(p.created_at)}</td>
                  <td className="px-4 py-3"><div className="flex flex-wrap gap-1">{r.map((x) => <Badge key={x} variant={x === "admin" ? "violet" : x === "seller" ? "soft" : "secondary"} className="capitalize">{x}</Badge>)}</div></td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      {(["seller", "admin"] as const).map((role) => {
                        const has = r.includes(role);
                        const self = p.id === user?.id && role === "admin";
                        return (
                          <Button key={role} size="sm" variant={has ? "outline" : "soft"} disabled={self || toggle.isPending} onClick={() => toggle.mutate({ userId: p.id, role, has })}>
                            {has ? `Remove ${role}` : `Make ${role}`}
                          </Button>
                        );
                      })}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function BusinessesTab({ businesses }: { businesses: Tables<"businesses">[] }) {
  const qc = useQueryClient();
  const toggle = useMutation({
    mutationFn: async ({ id, is_active }: { id: string; is_active: boolean }) => {
      const { error } = await supabase.from("businesses").update({ is_active }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Business updated");
      void qc.invalidateQueries();
    },
    onError: (e) => toast.error(e.message),
  });
  return (
    <div className="card-surface overflow-x-auto">
      <table className="w-full min-w-[720px] text-sm">
        <thead className="border-b bg-muted/60 text-left text-xs uppercase tracking-wider text-muted-foreground">
          <tr><th className="px-4 py-3">Business</th><th className="px-4 py-3">Category</th><th className="px-4 py-3">Contact</th><th className="px-4 py-3">Registered</th><th className="px-4 py-3 text-right">Active</th></tr>
        </thead>
        <tbody className="divide-y">
          {businesses.map((b) => (
            <tr key={b.id}>
              <td className="px-4 py-3">
                <div className="flex items-center gap-2"><Link to="/shops/$slug" params={{ slug: b.slug }} className="font-medium text-navy hover:text-primary">{b.name}</Link>{b.is_demo && <DemoBadge />}</div>
                <p className="text-xs text-muted-foreground">{b.address}</p>
              </td>
              <td className="px-4 py-3">{categoryLabel(b.category)}</td>
              <td className="px-4 py-3 text-muted-foreground">{b.phone ?? "—"}</td>
              <td className="px-4 py-3 text-muted-foreground">{formatDate(b.created_at)}</td>
              <td className="px-4 py-3 text-right"><Switch checked={b.is_active} onCheckedChange={(v) => toggle.mutate({ id: b.id, is_active: v })} aria-label={`Toggle ${b.name}`} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

type AdminProduct = AdminData["products"][number];

function ProductsTab({ products }: { products: AdminProduct[] }) {
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const [flagging, setFlagging] = useState<AdminProduct | null>(null);
  const [reason, setReason] = useState("");
  const update = useMutation({
    mutationFn: async (v: { id: string; is_flagged: boolean; flag_reason: string | null }) => {
      const { error } = await supabase.from("products").update({ is_flagged: v.is_flagged, flag_reason: v.flag_reason }).eq("id", v.id);
      if (error) throw error;
    },
    onSuccess: (_, v) => {
      toast.success(v.is_flagged ? "Listing flagged and hidden from marketplace" : "Listing restored");
      setFlagging(null);
      void qc.invalidateQueries();
    },
    onError: (e) => toast.error(e.message),
  });
  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("products").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Listing removed");
      void qc.invalidateQueries();
    },
    onError: (e) => toast.error(e.message),
  });
  const list = products.filter((p) => `${p.name} ${p.businesses?.name ?? ""}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="grid gap-4">
      <SearchBox value={q} onChange={setQ} placeholder="Search listings" />
      <div className="card-surface overflow-x-auto">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="border-b bg-muted/60 text-left text-xs uppercase tracking-wider text-muted-foreground">
            <tr><th className="px-4 py-3">Listing</th><th className="px-4 py-3">Shop</th><th className="px-4 py-3 text-right">Price</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Moderate</th></tr>
          </thead>
          <tbody className="divide-y">
            {list.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-3"><div className="flex items-center gap-3"><ProductImage src={p.image_url} alt={p.name} className="size-10 rounded-lg" /><span className="font-medium text-navy">{p.name}</span></div></td>
                <td className="px-4 py-3 text-muted-foreground">{p.businesses?.name}</td>
                <td className="px-4 py-3 text-right">{formatINR(p.price)}</td>
                <td className="px-4 py-3">
                  {p.is_flagged ? <Badge variant="destructive" title={p.flag_reason ?? ""}>Flagged</Badge> : p.is_active ? <Badge variant="success">Listed</Badge> : <Badge variant="secondary">Hidden by seller</Badge>}
                  {p.is_flagged && p.flag_reason && <p className="mt-1 max-w-48 text-xs text-muted-foreground">{p.flag_reason}</p>}
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1">
                    {p.is_flagged ? (
                      <Button size="sm" variant="outline" onClick={() => update.mutate({ id: p.id, is_flagged: false, flag_reason: null })}><FlagOff /> Restore</Button>
                    ) : (
                      <Button size="sm" variant="outline" onClick={() => { setFlagging(p); setReason(""); }}><Flag /> Flag</Button>
                    )}
                    <Button size="icon" variant="ghost" aria-label={`Remove ${p.name}`} onClick={() => { if (confirm(`Permanently remove "${p.name}"?`)) remove.mutate(p.id); }}><Trash2 className="text-destructive" /></Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Dialog open={Boolean(flagging)} onOpenChange={(o) => !o && setFlagging(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Flag “{flagging?.name}”</DialogTitle>
            <DialogDescription>The listing is hidden from the marketplace. The seller sees the reason.</DialogDescription>
          </DialogHeader>
          <Input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason, e.g. misleading description" maxLength={200} />
          <DialogFooter>
            <Button variant="outline" onClick={() => setFlagging(null)}>Cancel</Button>
            <Button
              variant="destructive"
              disabled={reason.trim().length < 3 || update.isPending}
              onClick={() => flagging && update.mutate({ id: flagging.id, is_flagged: true, flag_reason: reason.trim() })}
            >
              Flag listing
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function OrdersTab({ orders }: { orders: AdminData["orders"] }) {
  return (
    <div className="card-surface overflow-x-auto">
      <table className="w-full min-w-[760px] text-sm">
        <thead className="border-b bg-muted/60 text-left text-xs uppercase tracking-wider text-muted-foreground">
          <tr><th className="px-4 py-3">Order</th><th className="px-4 py-3">Customer</th><th className="px-4 py-3">Shop</th><th className="px-4 py-3">Date</th><th className="px-4 py-3 text-right">Total</th><th className="px-4 py-3">Status</th></tr>
        </thead>
        <tbody className="divide-y">
          {orders.map((o) => (
            <tr key={o.id}>
              <td className="px-4 py-3"><span className="font-mono font-semibold text-navy">#{o.id.slice(-8).toUpperCase()}</span> {o.is_demo && <DemoBadge />}</td>
              <td className="px-4 py-3">{o.customer_name}</td>
              <td className="px-4 py-3 text-muted-foreground">{o.businesses?.name}</td>
              <td className="px-4 py-3 text-muted-foreground">{formatDate(o.created_at)}</td>
              <td className="px-4 py-3 text-right font-semibold">{formatINR(o.total)}</td>
              <td className="px-4 py-3"><OrderStatusBadge status={o.status} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function SearchBox({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <div className="relative max-w-sm">
      <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="pl-9" />
    </div>
  );
}
