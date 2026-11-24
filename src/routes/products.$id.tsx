import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Loader2, MapPin, Minus, PackageX, Phone, Plus, ShieldCheck, ShoppingCart, Star, Store, Truck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { ProductImage } from "@/components/site/ProductImage";
import { DemoBadge } from "@/components/site/DemoBadge";
import { EmptyState } from "@/components/site/EmptyState";
import { ProductCard } from "@/components/site/ProductCard";
import { supabase } from "@/integrations/supabase/client";
import { productQuery, productsQuery, reviewsQuery } from "@/lib/queries";
import { categoryLabel, formatDate, formatINR } from "@/lib/constants";
import { useCart } from "@/lib/cart-store";
import { useAuth } from "@/lib/auth";
import { MAX_QTY_PER_ITEM } from "@/lib/cart";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/products/$id")({
  head: () => ({
    meta: [
      { title: "Product details — LocalBiz Portal" },
      { name: "description", content: "View product details, price in INR, seller information and reviews from a local Vijayapura shop." },
      { property: "og:title", content: "Product details — LocalBiz Portal" },
      { property: "og:description", content: "Product details, seller information and reviews from a local shop." },
      { property: "og:type", content: "product" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProductPage,
});

function ProductPage() {
  const { id } = Route.useParams();
  const { data: product, isLoading } = useQuery(productQuery(id));
  const all = useQuery(productsQuery());
  const cart = useCart();
  const navigate = useNavigate();
  const [qty, setQty] = useState(1);
  const viewed = useRef<string | null>(null);

  // Count one visit per product page open (used by analytics).
  useEffect(() => {
    if (viewed.current === id) return;
    viewed.current = id;
    void supabase.rpc("record_product_view", { _product_id: id });
  }, [id]);

  if (isLoading) {
    return (
      <div className="container-page grid gap-10 py-10 md:grid-cols-2">
        <Skeleton className="aspect-square rounded-2xl" />
        <div className="grid content-start gap-4"><Skeleton className="h-8 w-3/4" /><Skeleton className="h-6 w-1/3" /><Skeleton className="h-32" /></div>
      </div>
    );
  }
  if (!product) {
    return (
      <div className="container-page py-20">
        <EmptyState icon={PackageX} title="Product not found" description="This product may have been removed." action={<Button asChild><Link to="/marketplace">Back to marketplace</Link></Button>} />
      </div>
    );
  }

  const shop = product.businesses;
  const max = Math.min(product.stock, MAX_QTY_PER_ITEM);
  const outOfStock = product.stock <= 0;
  const related = (all.data ?? []).filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4);

  function add(goToCart: boolean) {
    if (!product || !shop) return;
    cart.add(
      {
        productId: product.id,
        name: product.name,
        price: Number(product.price),
        imageUrl: product.image_url,
        businessId: product.business_id,
        businessName: shop.name,
        stock: product.stock,
      },
      qty,
    );
    toast.success(`${qty} × ${product.name} added to cart`);
    if (goToCart) void navigate({ to: "/cart" });
  }

  return (
    <div className="container-page py-8">
      <Button asChild variant="ghost" size="sm" className="mb-4">
        <Link to="/marketplace"><ArrowLeft /> Back to marketplace</Link>
      </Button>
      <div className="grid gap-10 lg:grid-cols-2">
        <div className="card-surface overflow-hidden">
          <ProductImage src={product.image_url} alt={product.name} className="aspect-square w-full" />
        </div>
        <div>
          <div className="flex flex-wrap gap-2">
            <Badge variant="soft">{categoryLabel(product.category)}</Badge>
            {product.is_demo && <DemoBadge label="Demo product" />}
            {product.is_flagged && <Badge variant="destructive">Hidden by admin</Badge>}
          </div>
          <h1 className="mt-3 text-3xl font-bold text-navy md:text-4xl">{product.name}</h1>
          <p className="mt-4 font-display text-3xl font-bold text-primary">{formatINR(product.price)}</p>
          <p className="text-xs text-muted-foreground">Inclusive of all taxes · Free local delivery (demo)</p>
          <p className="mt-6 leading-relaxed text-muted-foreground">{product.description || "No description provided."}</p>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <div className="flex items-center rounded-xl border">
              <Button variant="ghost" size="icon" onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1} aria-label="Decrease quantity"><Minus /></Button>
              <span className="w-10 text-center font-semibold" aria-live="polite">{qty}</span>
              <Button variant="ghost" size="icon" onClick={() => setQty((q) => Math.min(max, q + 1))} disabled={qty >= max} aria-label="Increase quantity"><Plus /></Button>
            </div>
            <span className={cn("text-sm", outOfStock ? "text-destructive" : "text-success")}>
              {outOfStock ? "Out of stock" : `${product.stock} available`}
            </span>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button size="lg" onClick={() => add(false)} disabled={outOfStock}><ShoppingCart /> Add to cart</Button>
            <Button size="lg" variant="navy" onClick={() => add(true)} disabled={outOfStock}>Buy now</Button>
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <div className="flex items-center gap-3 rounded-xl bg-muted p-3 text-sm"><Truck className="size-5 text-primary" /> Local delivery in Vijayapura</div>
            <div className="flex items-center gap-3 rounded-xl bg-muted p-3 text-sm"><ShieldCheck className="size-5 text-primary" /> Demo checkout — no real charge</div>
          </div>

          {shop && (
            <div className="card-surface mt-8 p-5">
              <p className="eyebrow">Sold by</p>
              <div className="mt-2 flex items-start justify-between gap-4">
                <div>
                  <h2 className="flex items-center gap-2 text-lg font-semibold text-navy"><Store className="size-5 text-primary" /> {shop.name}</h2>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground"><MapPin className="size-3.5" /> {shop.address}</p>
                  {shop.phone && <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground"><Phone className="size-3.5" /> {shop.phone}</p>}
                </div>
                {shop.is_demo && <DemoBadge label="Demo business" />}
              </div>
              <Button asChild variant="soft" size="sm" className="mt-4">
                <Link to="/shops/$slug" params={{ slug: shop.slug }}>Visit shop</Link>
              </Button>
            </div>
          )}
        </div>
      </div>

      <Reviews productId={product.id} />

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="text-2xl font-bold text-navy">More in {categoryLabel(product.category)}</h2>
          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4 lg:gap-6">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  );
}

function Reviews({ productId }: { productId: string }) {
  const { data: reviews = [] } = useQuery(reviewsQuery(productId));
  const { user, profile } = useAuth();
  const qc = useQueryClient();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;
  const already = reviews.some((r) => r.user_id === user?.id);

  const submit = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("Please sign in to review");
      if (comment.trim().length < 3) throw new Error("Please write a short comment");
      const { error } = await supabase.from("reviews").insert({
        product_id: productId,
        user_id: user.id,
        reviewer_name: profile?.full_name || "Customer",
        rating,
        comment: comment.trim().slice(0, 500),
      });
      if (error) throw new Error(error.code === "23505" ? "You have already reviewed this product" : error.message);
    },
    onSuccess: () => {
      toast.success("Thanks for your review!");
      setComment("");
      void qc.invalidateQueries({ queryKey: ["reviews", productId] });
    },
    onError: (e) => toast.error(e.message),
  });

  return (
    <section className="mt-16 grid gap-8 lg:grid-cols-3">
      <div>
        <h2 className="text-2xl font-bold text-navy">Customer reviews</h2>
        <div className="mt-3 flex items-center gap-2">
          <Stars value={Math.round(avg)} />
          <span className="text-sm text-muted-foreground">{reviews.length ? `${avg.toFixed(1)} out of 5 · ${reviews.length} reviews` : "No reviews yet"}</span>
        </div>
        {user ? (
          already ? (
            <p className="mt-6 text-sm text-muted-foreground">You have reviewed this product.</p>
          ) : (
            <form className="card-surface mt-6 grid gap-3 p-4" onSubmit={(e) => { e.preventDefault(); submit.mutate(); }}>
              <p className="text-sm font-semibold text-navy">Write a review</p>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} type="button" onClick={() => setRating(n)} aria-label={`${n} stars`}>
                    <Star className={cn("size-6", n <= rating ? "fill-warning text-warning" : "text-border")} />
                  </button>
                ))}
              </div>
              <Textarea value={comment} onChange={(e) => setComment(e.target.value)} maxLength={500} placeholder="What did you like?" />
              <Button type="submit" disabled={submit.isPending}>{submit.isPending && <Loader2 className="animate-spin" />} Submit review</Button>
            </form>
          )
        ) : (
          <Button asChild variant="outline" className="mt-6"><Link to="/auth">Sign in to write a review</Link></Button>
        )}
      </div>
      <div className="grid content-start gap-4 lg:col-span-2">
        {reviews.map((r) => (
          <div key={r.id} className="card-surface p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="font-semibold text-navy">{r.reviewer_name}</p>
              <span className="text-xs text-muted-foreground">{formatDate(r.created_at)}</span>
            </div>
            <Stars value={r.rating} />
            <p className="mt-2 text-sm text-muted-foreground">{r.comment}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function Stars({ value }: { value: number }) {
  return (
    <div className="flex gap-0.5" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} className={cn("size-4", n <= value ? "fill-warning text-warning" : "text-border")} />
      ))}
    </div>
  );
}
