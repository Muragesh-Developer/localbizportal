import { useEffect, useState, type ReactNode } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { Banknote, CheckCircle2, CreditCard, Loader2, ShieldAlert, ShoppingCart, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PageHeader } from "@/components/site/PageHeader";
import { EmptyState } from "@/components/site/EmptyState";
import { DemoBadge } from "@/components/site/DemoBadge";
import { DemoQr } from "@/components/site/DemoQr";
import { supabase } from "@/integrations/supabase/client";
import { useCart } from "@/lib/cart-store";
import { useAuth } from "@/lib/auth";
import { groupByBusiness } from "@/lib/cart";
import { formatINR } from "@/lib/constants";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/checkout")({
  head: () => ({
    meta: [
      { title: "Checkout (Demo Payment) — LocalBiz Portal" },
      { name: "description", content: "Enter delivery details and complete a demo UPI, card or cash-on-delivery checkout." },
      { property: "og:title", content: "Checkout (Demo Payment) — LocalBiz Portal" },
      { property: "og:description", content: "Demo checkout for local shop orders." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CheckoutPage,
});

const schema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80),
  phone: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"),
  address: z.string().trim().min(5, "Enter your full address").max(250),
  city: z.string().trim().min(2, "Enter your city").max(60),
  pincode: z.string().trim().regex(/^[1-9]\d{5}$/, "Enter a valid 6-digit PIN code"),
});

type Payment = "upi" | "card" | "cod";
const PAYMENTS: { value: Payment; title: string; text: string; icon: typeof Smartphone }[] = [
  { value: "upi", title: "UPI", text: "Scan a demo QR (GPay, PhonePe, Paytm)", icon: Smartphone },
  { value: "card", title: "Debit / Credit card", text: "Simulated card payment", icon: CreditCard },
  { value: "cod", title: "Cash on delivery", text: "Pay the shop when it arrives", icon: Banknote },
];

function CheckoutPage() {
  const { items, totals, clear } = useCart();
  const { profile } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [payment, setPayment] = useState<Payment>("upi");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [form, setForm] = useState({ name: "", phone: "", address: "", city: "Vijayapura", pincode: "" });
  const [stage, setStage] = useState<"idle" | "paying" | "placing">("idle");
  const [pendingData, setPendingData] = useState<z.infer<typeof schema> | null>(null);

  useEffect(() => {
    if (profile) setForm((f) => ({ ...f, name: f.name || profile.full_name, phone: f.phone || profile.phone || "" }));
  }, [profile]);

  const groups = groupByBusiness(items);

  async function placeOrder(data: z.infer<typeof schema>) {
    setStage("placing");
    const { data: ids, error } = await supabase.rpc("place_order", {
      _items: items.map((i) => ({ product_id: i.productId, quantity: i.quantity })),
      _customer_name: data.name,
      _customer_phone: data.phone,
      _address: data.address,
      _city: data.city,
      _pincode: data.pincode,
      _payment_method: payment,
    });
    setStage("idle");
    setPendingData(null);
    if (error) {
      toast.error(error.message || "Could not place the order");
      return;
    }
    clear();
    void qc.invalidateQueries();
    toast.success("Order placed successfully!");
    await navigate({ to: "/orders", search: { placed: (ids ?? []).join(",") } });
  }

  function handleSubmit() {
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.message])));
      toast.error("Please fix the highlighted fields");
      return;
    }
    setErrors({});
    if (payment === "cod") {
      void placeOrder(parsed.data);
    } else {
      setPendingData(parsed.data);
      setStage("paying");
    }
  }

  if (items.length === 0) {
    return (
      <div className="container-page py-20">
        <EmptyState icon={ShoppingCart} title="Nothing to check out" description="Your cart is empty." action={<Button asChild><Link to="/marketplace">Explore marketplace</Link></Button>} />
      </div>
    );
  }

  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <>
      <PageHeader eyebrow="Checkout" title="Delivery & payment" description="This is a demonstration checkout. No real money is charged." actions={<DemoBadge label="Demo payment" />} />
      <div className="container-page py-10">
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-warning/40 bg-warning-soft p-4 text-sm text-foreground">
          <ShieldAlert className="mt-0.5 size-5 shrink-0 text-warning" />
          <p><strong>DEMO PAYMENT:</strong> UPI and card payments are simulated for this college project. No payment gateway is connected and no money is transferred.</p>
        </div>
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="grid content-start gap-6 lg:col-span-2">
            <section className="card-surface p-6">
              <h2 className="text-lg font-semibold text-navy">1. Customer & delivery details</h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <FormField label="Full name" error={errors["name"]}><Input value={form.name} onChange={set("name")} autoComplete="name" /></FormField>
                <FormField label="Mobile number" error={errors["phone"]}><Input value={form.phone} onChange={set("phone")} inputMode="numeric" maxLength={10} placeholder="9876543210" /></FormField>
                <FormField label="Delivery address" error={errors["address"]} className="sm:col-span-2">
                  <Textarea value={form.address} onChange={set("address")} placeholder="House no., street, area, landmark" rows={3} />
                </FormField>
                <FormField label="City" error={errors["city"]}><Input value={form.city} onChange={set("city")} /></FormField>
                <FormField label="PIN code" error={errors["pincode"]}><Input value={form.pincode} onChange={set("pincode")} inputMode="numeric" maxLength={6} placeholder="586101" /></FormField>
              </div>
            </section>
            <section className="card-surface p-6">
              <h2 className="text-lg font-semibold text-navy">2. Payment method</h2>
              <div className="mt-5 grid gap-3 sm:grid-cols-3" role="radiogroup">
                {PAYMENTS.map((p) => (
                  <button
                    key={p.value}
                    type="button"
                    role="radio"
                    aria-checked={payment === p.value}
                    onClick={() => setPayment(p.value)}
                    className={cn(
                      "flex flex-col items-start gap-2 rounded-xl border p-4 text-left transition-all",
                      payment === p.value ? "border-primary bg-primary-soft ring-1 ring-primary" : "hover:bg-muted",
                    )}
                  >
                    <p.icon className={cn("size-5", payment === p.value ? "text-primary" : "text-muted-foreground")} />
                    <span className="font-semibold text-navy">{p.title}</span>
                    <span className="text-xs text-muted-foreground">{p.text}</span>
                  </button>
                ))}
              </div>
            </section>
          </div>
          <aside className="card-surface h-fit p-6 lg:sticky lg:top-24">
            <h2 className="text-lg font-semibold text-navy">Order summary</h2>
            <div className="mt-4 grid gap-4">
              {groups.map((g) => (
                <div key={g.businessId}>
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{g.businessName}</p>
                  <ul className="mt-2 grid gap-1.5 text-sm">
                    {g.items.map((i) => (
                      <li key={i.productId} className="flex justify-between gap-3">
                        <span className="line-clamp-1">{i.quantity} × {i.name}</span>
                        <span className="shrink-0">{formatINR(i.price * i.quantity)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <div className="mt-4 grid gap-2 border-t pt-4 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Delivery</span><span className="text-success">Free</span></div>
              <div className="flex justify-between text-base font-bold text-navy"><span>Total</span><span>{formatINR(totals.total)}</span></div>
              {groups.length > 1 && <p className="text-xs text-muted-foreground">{groups.length} separate orders will be created, one per shop.</p>}
            </div>
            <Button size="lg" className="mt-6 w-full" onClick={handleSubmit} disabled={stage !== "idle"}>
              {stage === "placing" && <Loader2 className="animate-spin" />}
              {payment === "cod" ? "Place order" : `Pay ${formatINR(totals.total)} (Demo)`}
            </Button>
          </aside>
        </div>
      </div>

      <Dialog open={stage === "paying"} onOpenChange={(o) => { if (!o) { setStage("idle"); setPendingData(null); } }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">{payment === "upi" ? "UPI payment" : "Card payment"} <DemoBadge /></DialogTitle>
            <DialogDescription>Simulated payment for demonstration — nothing will be charged.</DialogDescription>
          </DialogHeader>
          {payment === "upi" ? (
            <div className="flex flex-col items-center gap-3 py-2">
              <div className="rounded-xl border p-3"><DemoQr seed={`${totals.total}-${items.length}`} /></div>
              <p className="text-sm font-semibold text-navy">localbiz.demo@upi</p>
              <p className="font-display text-2xl font-bold text-primary">{formatINR(totals.total)}</p>
              <p className="text-center text-xs text-muted-foreground">Demo QR — do not scan. Click below to simulate a successful UPI payment.</p>
            </div>
          ) : (
            <div className="grid gap-3 py-2">
              <Input value="4111 1111 1111 1111" readOnly aria-label="Demo card number" />
              <div className="grid grid-cols-2 gap-3">
                <Input value="12/30" readOnly aria-label="Demo expiry" />
                <Input value="123" readOnly aria-label="Demo CVV" />
              </div>
              <p className="text-xs text-muted-foreground">Test card details are pre-filled. No card is charged.</p>
            </div>
          )}
          <Button size="lg" variant="success" onClick={() => pendingData && void placeOrder(pendingData)}>
            <CheckCircle2 /> Simulate successful payment
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}

function FormField({ label, error, className, children }: { label: string; error?: string | undefined; className?: string; children: ReactNode }) {
  return (
    <div className={cn("grid gap-1.5", className)}>
      <Label>{label}</Label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
