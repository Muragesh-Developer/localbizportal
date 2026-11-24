import { useEffect, useState, type ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { ExternalLink, Loader2, Plus, Store } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DemoBadge } from "@/components/site/DemoBadge";
import { ImageUpload } from "@/components/seller/ImageUpload";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { useAuth } from "@/lib/auth";
import { useMyBusinesses } from "@/lib/use-analytics-data";
import { CATEGORIES, slugify } from "@/lib/constants";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/seller/business")({
  component: SellerBusiness,
});

const schema = z.object({
  name: z.string().trim().min(2, "Shop name must be at least 2 characters").max(100),
  category: z.enum(["Electronics", "Clothing", "Grocery", "Food", "Handicrafts", "Home"], { message: "Choose a category" }),
  description: z.string().trim().min(10, "Describe your shop in at least 10 characters").max(600),
  address: z.string().trim().min(5, "Enter the shop address").max(200),
  city: z.string().trim().min(2, "Enter the city").max(60),
  phone: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"),
  cover_url: z.string().nullable(),
  is_active: z.boolean(),
});
type FormState = Omit<z.infer<typeof schema>, "category"> & { category: string };

function toForm(b: Tables<"businesses"> | null): FormState {
  return {
    name: b?.name ?? "",
    category: b?.category ?? "",
    description: b?.description ?? "",
    address: b?.address ?? "",
    city: b?.city ?? "Vijayapura",
    phone: b?.phone ?? "",
    cover_url: b?.cover_url ?? null,
    is_active: b?.is_active ?? true,
  };
}

function SellerBusiness() {
  const { user } = useAuth();
  const businesses = useMyBusinesses(user?.id);
  // null = show the first shop, "new" = registration form
  const [selected, setSelected] = useState<string | null>(null);
  const qc = useQueryClient();
  const current =
    selected === "new" ? null : (businesses.data?.find((b) => b.id === selected) ?? businesses.data?.[0] ?? null);
  const [form, setForm] = useState<FormState>(toForm(null));
  const [errors, setErrors] = useState<Record<string, string>>({});
  useEffect(() => {
    setForm(toForm(current));
    setErrors({});
  }, [current?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const save = useMutation({
    mutationFn: async (values: z.infer<typeof schema>) => {
      if (current) {
        const { error } = await supabase.from("businesses").update(values).eq("id", current.id);
        if (error) throw error;
        return current.id;
      }
      const slug = `${slugify(values.name)}-${Math.random().toString(36).slice(2, 6)}`;
      const { data, error } = await supabase.from("businesses").insert({ ...values, slug, owner_id: user!.id }).select("id").single();
      if (error) throw error;
      return data.id;
    },
    onSuccess: (id) => {
      toast.success(current ? "Business details saved" : "Business registered! Now add your products.");
      void qc.invalidateQueries();
      setSelected(id);
    },
    onError: (e) => toast.error(e.message),
  });

  function submit() {
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.message])));
      return;
    }
    setErrors({});
    save.mutate(parsed.data);
  }
  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => setForm((f) => ({ ...f, [k]: v }));

  if (businesses.isLoading || !user) return <Loader2 className="mx-auto size-6 animate-spin text-muted-foreground" />;

  return (
    <div className="grid gap-6 lg:grid-cols-4">
      <aside className="grid content-start gap-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Your shops</p>
        {businesses.data?.map((b) => (
          <button
            key={b.id}
            onClick={() => setSelected(b.id)}
            className={cn("flex items-center gap-2 rounded-xl border p-3 text-left text-sm transition-colors", current?.id === b.id ? "border-primary bg-primary-soft text-primary" : "hover:bg-muted")}
          >
            <Store className="size-4 shrink-0" /> <span className="line-clamp-1 font-medium">{b.name}</span>
          </button>
        ))}
        <Button variant={!current ? "default" : "outline"} onClick={() => setSelected("new")}><Plus /> Register new business</Button>
      </aside>
      <div className="card-surface p-6 lg:col-span-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-navy">{current ? "Business profile" : "Register your business"}</h2>
            <p className="text-sm text-muted-foreground">{current ? "Update how your shop appears to customers." : "Tell customers about your shop."}</p>
          </div>
          <div className="flex items-center gap-2">
            {current?.is_demo && <DemoBadge label="Demo business" />}
            {current && (
              <Button asChild variant="outline" size="sm"><Link to="/shops/$slug" params={{ slug: current.slug }}><ExternalLink /> View shop</Link></Button>
            )}
          </div>
        </div>
        <form className="mt-6 grid gap-4 sm:grid-cols-2" noValidate onSubmit={(e) => { e.preventDefault(); submit(); }}>
          <div className="grid gap-1.5 sm:col-span-2">
            <Label>Shop cover photo</Label>
            <ImageUpload value={form.cover_url} onChange={(url) => set("cover_url", url)} userId={user.id} aspect="wide" />
          </div>
          <F label="Shop name" error={errors["name"]}><Input value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Sri Ganesh Textiles" /></F>
          <F label="Main category" error={errors["category"]}>
            <Select value={form.category} onValueChange={(v) => set("category", v)}>
              <SelectTrigger><SelectValue placeholder="Choose category" /></SelectTrigger>
              <SelectContent>{CATEGORIES.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}</SelectContent>
            </Select>
          </F>
          <F label="Description" error={errors["description"]} wide><Textarea value={form.description} onChange={(e) => set("description", e.target.value)} rows={3} /></F>
          <F label="Address" error={errors["address"]} wide><Input value={form.address} onChange={(e) => set("address", e.target.value)} placeholder="Street, area, landmark" /></F>
          <F label="City" error={errors["city"]}><Input value={form.city} onChange={(e) => set("city", e.target.value)} /></F>
          <F label="Contact number" error={errors["phone"]}><Input value={form.phone} onChange={(e) => set("phone", e.target.value)} inputMode="numeric" maxLength={10} /></F>
          <label className="flex items-center justify-between rounded-xl border p-3 sm:col-span-2">
            <span>
              <span className="block text-sm font-medium">Shop is open for orders</span>
              <span className="text-xs text-muted-foreground">Turn off to hide your shop from the marketplace</span>
            </span>
            <Switch checked={form.is_active} onCheckedChange={(v) => set("is_active", v)} />
          </label>
          <div className="sm:col-span-2">
            <Button type="submit" disabled={save.isPending}>{save.isPending && <Loader2 className="animate-spin" />} {current ? "Save changes" : "Register business"}</Button>
          </div>
        </form>
      </div>
    </div>
  );
}

function F({ label, error, wide, children }: { label: string; error?: string | undefined; wide?: boolean; children: ReactNode }) {
  return (
    <div className={cn("grid gap-1.5", wide && "sm:col-span-2")}>
      <Label>{label}</Label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
