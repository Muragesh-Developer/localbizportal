import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, ShoppingBag, Store } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { demoLogin } from "@/lib/demo.functions";

export function DemoLoginButtons({ layout = "row" }: { layout?: "row" | "stack" }) {
  const login = useServerFn(demoLogin);
  const navigate = useNavigate();
  const [busy, setBusy] = useState<"seller" | "customer" | null>(null);

  async function handle(role: "seller" | "customer") {
    setBusy(role);
    try {
      const { tokenHash } = await login({ data: { role } });
      const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: "magiclink" });
      if (error) throw error;
      toast.success(role === "seller" ? "Signed in as Demo Seller" : "Signed in as Demo Customer");
      await navigate({ to: role === "seller" ? "/seller" : "/marketplace" });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Demo sign-in failed");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className={layout === "row" ? "flex flex-wrap gap-2" : "grid gap-2"}>
      <Button variant="navy" onClick={() => handle("seller")} disabled={busy !== null}>
        {busy === "seller" ? <Loader2 className="animate-spin" /> : <Store />} Try as Demo Seller
      </Button>
      <Button variant="outline" onClick={() => handle("customer")} disabled={busy !== null}>
        {busy === "customer" ? <Loader2 className="animate-spin" /> : <ShoppingBag />} Try as Demo Customer
      </Button>
    </div>
  );
}
