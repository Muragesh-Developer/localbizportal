import { createFileRoute } from "@tanstack/react-router";
import { MapPin, Store, ShoppingBag } from "lucide-react";
export const Route = createFileRoute("/_authenticated/assistant/")({ component: AssistantWelcome });
function AssistantWelcome() {
  return (
    <div className="card-surface flex min-h-96 flex-col items-center justify-center p-8 text-center">
      <span className="grid size-16 place-items-center rounded-2xl bg-primary-soft text-primary">
        <Store className="size-8" />
      </span>
      <h2 className="mt-5 text-2xl font-bold text-navy">Your guide to local shopping</h2>
      <p className="mt-3 max-w-md text-muted-foreground">
        Choose New chat to ask about a product. Vyapar AI will show matching portal products and the
        shops’ listed addresses.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3 text-sm">
        <span className="flex items-center gap-2 rounded-xl bg-muted p-3">
          <ShoppingBag className="size-4" />
          Product recommendations
        </span>
        <span className="flex items-center gap-2 rounded-xl bg-muted p-3">
          <MapPin className="size-4" />
          Shop locations
        </span>
      </div>
      <p className="mt-6 max-w-md text-xs text-muted-foreground">
        Current sample shops and their addresses are DEMO DATA, not verified real businesses. No
        live nearby-shop search is connected.
      </p>
    </div>
  );
}
