import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, ExternalLink, Loader2, Package, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { ProductImage } from "@/components/site/ProductImage";
import { EmptyState } from "@/components/site/EmptyState";
import { NoBusiness } from "@/components/seller/NoBusiness";
import { ProductFormDialog } from "@/components/seller/ProductFormDialog";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { useAuth } from "@/lib/auth";
import { useMyBusinesses } from "@/lib/use-analytics-data";
import { CATEGORIES, categoryLabel, formatINR } from "@/lib/constants";

export const Route = createFileRoute("/_authenticated/seller/products")({
  component: SellerProducts,
});

function SellerProducts() {
  const { user } = useAuth();
  const businesses = useMyBusinesses(user?.id);
  const ids = (businesses.data ?? []).map((b) => b.id);
  const qc = useQueryClient();
  const [editing, setEditing] = useState<Tables<"products"> | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deleting, setDeleting] = useState<Tables<"products"> | null>(null);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");

  const products = useQuery({
    queryKey: ["seller-products", ids.join(",")],
    enabled: ids.length > 0,
    queryFn: async () => {
      const { data, error } = await supabase.from("products").select("*").in("business_id", ids).order("created_at", { ascending: false }).order("name");
      if (error) throw error;
      return data;
    },
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("products").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Product deleted");
      setDeleting(null);
      void qc.invalidateQueries();
    },
    onError: (e) => toast.error(e.message),
  });

  const list = useMemo(
    () =>
      (products.data ?? []).filter(
        (p) => (cat === "all" || p.category === cat) && p.name.toLowerCase().includes(q.trim().toLowerCase()),
      ),
    [products.data, q, cat],
  );
  const shopName = (id: string) => businesses.data?.find((b) => b.id === id)?.name ?? "";

  if (businesses.isLoading) return <Loader2 className="mx-auto size-6 animate-spin text-muted-foreground" />;
  if (!ids.length || !user) return <NoBusiness />;

  return (
    <div className="grid gap-5">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row">
          <div className="relative flex-1 md:max-w-xs">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search your products" className="pl-9" />
          </div>
          <Select value={cat} onValueChange={setCat}>
            <SelectTrigger className="sm:w-48"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {CATEGORIES.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <Button onClick={() => { setEditing(null); setFormOpen(true); }}><Plus /> Add product</Button>
      </div>

      {products.isLoading ? (
        <Loader2 className="mx-auto size-6 animate-spin text-muted-foreground" />
      ) : list.length === 0 ? (
        <EmptyState icon={Package} title="No products found" description="Add your first product to start selling." />
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="border-b bg-muted/60 text-left text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3 text-right">Price</th>
                <th className="px-4 py-3 text-right">Stock</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {list.map((p) => (
                <tr key={p.id} className="hover:bg-muted/40">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <ProductImage src={p.image_url} alt={p.name} className="size-12 rounded-lg" />
                      <div>
                        <p className="font-medium text-navy">{p.name}</p>
                        {ids.length > 1 && <p className="text-xs text-muted-foreground">{shopName(p.business_id)}</p>}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">{categoryLabel(p.category)}</td>
                  <td className="px-4 py-3 text-right font-semibold">{formatINR(p.price)}</td>
                  <td className={`px-4 py-3 text-right ${p.stock <= 5 ? "font-semibold text-destructive" : ""}`}>{p.stock}</td>
                  <td className="px-4 py-3">
                    {p.is_flagged ? (
                      <Badge variant="destructive" title={p.flag_reason ?? ""}><AlertTriangle className="size-3" /> Flagged by admin</Badge>
                    ) : p.is_active ? (
                      <Badge variant="success">Listed</Badge>
                    ) : (
                      <Badge variant="secondary">Hidden</Badge>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <Button asChild variant="ghost" size="icon" aria-label="View in marketplace">
                        <Link to="/products/$id" params={{ id: p.id }}><ExternalLink /></Link>
                      </Button>
                      <Button variant="ghost" size="icon" aria-label={`Edit ${p.name}`} onClick={() => { setEditing(p); setFormOpen(true); }}><Pencil /></Button>
                      <Button variant="ghost" size="icon" aria-label={`Delete ${p.name}`} onClick={() => setDeleting(p)}><Trash2 className="text-destructive" /></Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ProductFormDialog open={formOpen} onOpenChange={setFormOpen} product={editing} businesses={businesses.data ?? []} userId={user.id} />

      <AlertDialog open={Boolean(deleting)} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete “{deleting?.name}”?</AlertDialogTitle>
            <AlertDialogDescription>This removes the product from the marketplace. Past orders keep their details.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => deleting && remove.mutate(deleting.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
