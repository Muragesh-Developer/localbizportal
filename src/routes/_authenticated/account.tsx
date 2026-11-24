import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { z } from "zod";
import { BarChart3, Loader2, Package, ShieldCheck, Store, UserRound } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/site/PageHeader";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/_authenticated/account")({
  head: () => ({
    meta: [
      { title: "My Account — LocalBiz Portal" },
      { name: "description", content: "Update your profile and manage your seller or customer account." },
      { property: "og:title", content: "My Account — LocalBiz Portal" },
      { property: "og:description", content: "Manage your LocalBiz Portal account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AccountPage,
});

const schema = z.object({
  full_name: z.string().trim().min(2, "Enter your full name").max(80),
  phone: z.string().trim().regex(/^([6-9]\d{9})?$/, "Enter a valid 10-digit mobile number"),
  city: z.string().trim().max(60),
});

function AccountPage() {
  const { user, profile, roles, isSeller, isAdmin, refreshAccount } = useAuth();
  const [form, setForm] = useState({ full_name: "", phone: "", city: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (profile) setForm({ full_name: profile.full_name, phone: profile.phone ?? "", city: profile.city ?? "" });
  }, [profile]);

  const save = useMutation({
    mutationFn: async (v: z.infer<typeof schema>) => {
      const { error } = await supabase.from("profiles").update({ ...v, phone: v.phone || null }).eq("id", user!.id);
      if (error) throw error;
    },
    onSuccess: async () => {
      toast.success("Profile saved");
      await refreshAccount();
    },
    onError: (e) => toast.error(e.message),
  });

  const becomeSeller = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("user_roles").insert({ user_id: user!.id, role: "seller" });
      if (error && error.code !== "23505") throw error;
    },
    onSuccess: async () => {
      toast.success("Seller tools unlocked! Register your business next.");
      await refreshAccount();
    },
    onError: (e) => toast.error(e.message),
  });

  return (
    <>
      <PageHeader eyebrow="Account" title="My account" description={user?.email ?? ""} />
      <div className="container-page grid gap-6 py-10 lg:grid-cols-3">
        <form
          className="card-surface grid content-start gap-4 p-6 lg:col-span-2"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            const parsed = schema.safeParse(form);
            if (!parsed.success) {
              setErrors(Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.message])));
              return;
            }
            setErrors({});
            save.mutate(parsed.data);
          }}
        >
          <h2 className="flex items-center gap-2 text-lg font-semibold text-navy"><UserRound className="size-5 text-primary" /> Profile</h2>
          {(["full_name", "phone", "city"] as const).map((k) => (
            <div key={k} className="grid gap-1.5">
              <Label htmlFor={k}>{k === "full_name" ? "Full name" : k === "phone" ? "Mobile number" : "City"}</Label>
              <Input id={k} value={form[k]} onChange={(e) => setForm((f) => ({ ...f, [k]: e.target.value }))} />
              {errors[k] && <p className="text-xs text-destructive">{errors[k]}</p>}
            </div>
          ))}
          <Button type="submit" className="justify-self-start" disabled={save.isPending}>{save.isPending && <Loader2 className="animate-spin" />} Save profile</Button>
        </form>
        <div className="grid content-start gap-6">
          <div className="card-surface p-6">
            <h2 className="text-lg font-semibold text-navy">Account roles</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {roles.map((r) => <Badge key={r} variant={r === "admin" ? "violet" : r === "seller" ? "soft" : "secondary"} className="capitalize">{r}</Badge>)}
            </div>
            <div className="mt-5 grid gap-2">
              {isSeller ? (
                <>
                  <Button asChild variant="outline"><Link to="/seller"><Store /> Seller dashboard</Link></Button>
                  <Button asChild variant="outline"><Link to="/analytics"><BarChart3 /> Market analytics</Link></Button>
                </>
              ) : (
                <div className="rounded-xl bg-primary-soft p-4">
                  <p className="text-sm font-semibold text-navy">Own a local business?</p>
                  <p className="mt-1 text-xs text-muted-foreground">Unlock seller tools to list products and see analytics.</p>
                  <Button className="mt-3" size="sm" onClick={() => becomeSeller.mutate()} disabled={becomeSeller.isPending}>
                    {becomeSeller.isPending && <Loader2 className="animate-spin" />} Become a seller
                  </Button>
                </div>
              )}
              {isAdmin && <Button asChild variant="outline"><Link to="/admin"><ShieldCheck /> Admin dashboard</Link></Button>}
              <Button asChild variant="outline"><Link to="/orders"><Package /> My orders</Link></Button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
