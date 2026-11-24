import { createFileRoute, Link } from "@tanstack/react-router";
import { Minus, Plus, ShoppingCart, Store, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/site/PageHeader";
import { EmptyState } from "@/components/site/EmptyState";
import { ProductImage } from "@/components/site/ProductImage";
import { useCart } from "@/lib/cart-store";
import { groupByBusiness, MAX_QTY_PER_ITEM } from "@/lib/cart";
import { formatINR } from "@/lib/constants";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Your Cart — LocalBiz Portal" },
      { name: "description", content: "Review the products in your cart, change quantities and continue to the demo checkout." },
      { property: "og:title", content: "Your Cart — LocalBiz Portal" },
      { property: "og:description", content: "Review your cart and continue to the demo checkout." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CartPage,
});

function CartPage() {
  const { items, totals, update, remove, clear } = useCart();
  const groups = groupByBusiness(items);

  return (
    <>
      <PageHeader eyebrow="Shopping cart" title="Your cart" description="Each shop receives a separate order at checkout." />
      <div className="container-page py-10">
        {items.length === 0 ? (
          <EmptyState
            icon={ShoppingCart}
            title="Your cart is empty"
            description="Browse local shops and add products you like."
            action={<Button asChild><Link to="/marketplace">Explore marketplace</Link></Button>}
          />
        ) : (
          <div className="grid gap-8 lg:grid-cols-3">
            <div className="grid content-start gap-6 lg:col-span-2">
              {groups.map((g) => (
                <div key={g.businessId} className="card-surface overflow-hidden">
                  <div className="flex items-center justify-between border-b bg-muted/60 px-5 py-3">
                    <p className="flex items-center gap-2 text-sm font-semibold text-navy"><Store className="size-4 text-primary" /> {g.businessName}</p>
                    <p className="text-sm text-muted-foreground">{formatINR(g.subtotal)}</p>
                  </div>
                  <ul className="divide-y">
                    {g.items.map((item) => (
                      <li key={item.productId} className="flex gap-4 p-5">
                        <Link to="/products/$id" params={{ id: item.productId }} className="shrink-0">
                          <ProductImage src={item.imageUrl} alt={item.name} className="size-20 rounded-lg" />
                        </Link>
                        <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <Link to="/products/$id" params={{ id: item.productId }} className="font-semibold text-navy hover:text-primary">{item.name}</Link>
                            <p className="text-sm text-muted-foreground">{formatINR(item.price)} each</p>
                          </div>
                          <div className="flex items-center gap-4">
                            <div className="flex items-center rounded-lg border">
                              <Button variant="ghost" size="icon" className="size-8" onClick={() => update(item.productId, item.quantity - 1)} aria-label={`Decrease ${item.name}`}><Minus /></Button>
                              <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="size-8"
                                onClick={() => update(item.productId, item.quantity + 1)}
                                disabled={item.quantity >= Math.min(item.stock, MAX_QTY_PER_ITEM)}
                                aria-label={`Increase ${item.name}`}
                              ><Plus /></Button>
                            </div>
                            <p className="w-20 text-right font-semibold text-navy">{formatINR(item.price * item.quantity)}</p>
                            <Button variant="ghost" size="icon" onClick={() => remove(item.productId)} aria-label={`Remove ${item.name}`}>
                              <Trash2 className="text-destructive" />
                            </Button>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              <Button variant="ghost" className="justify-self-start text-destructive" onClick={clear}><Trash2 /> Empty cart</Button>
            </div>
            <aside className="card-surface h-fit p-6 lg:sticky lg:top-24">
              <h2 className="text-lg font-semibold text-navy">Order summary</h2>
              <dl className="mt-4 grid gap-2 text-sm">
                <div className="flex justify-between"><dt className="text-muted-foreground">Items</dt><dd>{totals.itemCount}</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd>{formatINR(totals.subtotal)}</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Delivery</dt><dd className="text-success">Free (demo)</dd></div>
                <div className="mt-2 flex justify-between border-t pt-3 text-base font-bold text-navy"><dt>Total</dt><dd>{formatINR(totals.total)}</dd></div>
              </dl>
              <Button asChild size="lg" className="mt-6 w-full"><Link to="/checkout">Proceed to checkout</Link></Button>
              <Button asChild variant="ghost" className="mt-2 w-full"><Link to="/marketplace">Continue shopping</Link></Button>
            </aside>
          </div>
        )}
      </div>
    </>
  );
}
