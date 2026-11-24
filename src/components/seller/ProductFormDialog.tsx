import { useEffect, useState, type ReactNode } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { CATEGORIES } from "@/lib/constants";
import { ImageUpload } from "./ImageUpload";

const schema = z.object({
  business_id: z.string().uuid("Choose a shop"),
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(120),
  category: z.enum(["Electronics", "Clothing", "Grocery", "Food", "Handicrafts", "Home"], { message: "Choose a category" }),
  price: z.coerce.number({ message: "Enter a price" }).positive("Price must be more than ₹0").max(10000000),
  stock: z.coerce.number({ message: "Enter stock" }).int("Stock must be a whole number").min(0, "Stock cannot be negative").max(100000),
  description: z.string().trim().max(1000),
  image_url: z.string().nullable(),
  is_active: z.boolean(),
});

type FormState = {
  business_id: string;
  name: string;
  category: string;
  price: string;
  stock: string;
  description: string;
  image_url: string | null;
  is_active: boolean;
};

export function ProductFormDialog({
  open,
  onOpenChange,
  product,
  businesses,
  userId,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  product: Tables<"products"> | null;
  businesses: Tables<"businesses">[];
  userId: string;
}) {
  const qc = useQueryClient();
  const empty: FormState = {
    business_id: businesses[0]?.id ?? "",
    name: "",
    category: businesses[0]?.category ?? "",
    price: "",
    stock: "10",
    description: "",
    image_url: null,
    is_active: true,
  };
  const [form, setForm] = useState<FormState>(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setForm(
      product
        ? {
            business_id: product.business_id,
            name: product.name,
            category: product.category,
            price: String(product.price),
            stock: String(product.stock),
            description: product.description,
            image_url: product.image_url,
            is_active: product.is_active,
          }
        : empty,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, product]);

  const save = useMutation({
    mutationFn: async (values: z.infer<typeof schema>) => {
      if (product) {
        const { error } = await supabase.from("products").update(values).eq("id", product.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("products").insert(values);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      toast.success(product ? "Product updated" : "Product added");
      void qc.invalidateQueries();
      onOpenChange(false);
    },
    onError: (e) => toast.error(e.message || "Could not save product"),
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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{product ? "Edit product" : "Add new product"}</DialogTitle>
          <DialogDescription>Prices are in Indian Rupees (₹).</DialogDescription>
        </DialogHeader>
        <form className="grid gap-4" noValidate onSubmit={(e) => { e.preventDefault(); submit(); }}>
          <div className="grid gap-1.5">
            <Label>Product image</Label>
            <ImageUpload value={form.image_url} onChange={(url) => set("image_url", url)} userId={userId} />
          </div>
          {businesses.length > 1 && (
            <F label="Shop" error={errors["business_id"]}>
              <Select value={form.business_id} onValueChange={(v) => set("business_id", v)}>
                <SelectTrigger><SelectValue placeholder="Choose shop" /></SelectTrigger>
                <SelectContent>{businesses.map((b) => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}</SelectContent>
              </Select>
            </F>
          )}
          <F label="Product name" error={errors["name"]}>
            <Input value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Ilkal Cotton Saree" />
          </F>
          <F label="Category" error={errors["category"]}>
            <Select value={form.category} onValueChange={(v) => set("category", v)}>
              <SelectTrigger><SelectValue placeholder="Choose category" /></SelectTrigger>
              <SelectContent>{CATEGORIES.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}</SelectContent>
            </Select>
          </F>
          <div className="grid grid-cols-2 gap-4">
            <F label="Price (₹)" error={errors["price"]}>
              <Input type="number" min={1} step="1" value={form.price} onChange={(e) => set("price", e.target.value)} placeholder="499" />
            </F>
            <F label="Stock" error={errors["stock"]}>
              <Input type="number" min={0} step="1" value={form.stock} onChange={(e) => set("stock", e.target.value)} />
            </F>
          </div>
          <F label="Description" error={errors["description"]}>
            <Textarea value={form.description} onChange={(e) => set("description", e.target.value)} rows={3} placeholder="Size, material, weight, how to use…" />
          </F>
          <label className="flex items-center justify-between rounded-xl border p-3">
            <span>
              <span className="block text-sm font-medium">Visible in marketplace</span>
              <span className="text-xs text-muted-foreground">Turn off to hide without deleting</span>
            </span>
            <Switch checked={form.is_active} onCheckedChange={(v) => set("is_active", v)} />
          </label>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={save.isPending}>{save.isPending && <Loader2 className="animate-spin" />} {product ? "Save changes" : "Add product"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function F({ label, error, children }: { label: string; error?: string | undefined; children: ReactNode }) {
  return (
    <div className="grid gap-1.5">
      <Label>{label}</Label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
