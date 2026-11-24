import { Link } from "@tanstack/react-router";
import { ShoppingCart, Store } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/lib/cart-store";
import { categoryLabel, formatINR } from "@/lib/constants";
import type { ProductWithBusiness } from "@/lib/queries";
import { ProductImage } from "./ProductImage";
import { DemoBadge } from "./DemoBadge";

export function ProductCard({ product }: { product: ProductWithBusiness }) {
  const cart = useCart();
  const outOfStock = product.stock <= 0;

  function handleAdd() {
    if (!product.businesses) return;
    cart.add({
      productId: product.id,
      name: product.name,
      price: Number(product.price),
      imageUrl: product.image_url,
      businessId: product.business_id,
      businessName: product.businesses.name,
      stock: product.stock,
    });
    toast.success(`${product.name} added to cart`);
  }

  return (
    <article className="card-surface card-hover group flex flex-col overflow-hidden">
      <Link to="/products/$id" params={{ id: product.id }} className="relative block aspect-square overflow-hidden bg-muted">
        <ProductImage src={product.image_url} alt={product.name} className="size-full transition-transform duration-500 group-hover:scale-105" />
        <div className="absolute left-3 top-3 flex gap-1.5">
          <Badge variant="soft" className="bg-background/90 backdrop-blur">{categoryLabel(product.category)}</Badge>
          {product.is_demo && <DemoBadge />}
        </div>
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-4">
        {product.businesses && (
          <Link
            to="/shops/$slug"
            params={{ slug: product.businesses.slug }}
            className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-primary"
          >
            <Store className="size-3.5" /> {product.businesses.name}
          </Link>
        )}
        <Link to="/products/$id" params={{ id: product.id }} className="line-clamp-2 font-semibold leading-snug text-foreground hover:text-primary">
          {product.name}
        </Link>
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <div>
            <p className="font-display text-lg font-bold text-navy">{formatINR(product.price)}</p>
            <p className={`text-xs ${outOfStock ? "text-destructive" : "text-muted-foreground"}`}>
              {outOfStock ? "Out of stock" : `${product.stock} in stock`}
            </p>
          </div>
          <Button size="sm" onClick={handleAdd} disabled={outOfStock} aria-label={`Add ${product.name} to cart`}>
            <ShoppingCart /> Add
          </Button>
        </div>
      </div>
    </article>
  );
}
