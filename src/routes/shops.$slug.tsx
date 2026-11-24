import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, MapPin, Phone, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ProductCard } from "@/components/site/ProductCard";
import { ProductImage } from "@/components/site/ProductImage";
import { DemoBadge } from "@/components/site/DemoBadge";
import { EmptyState } from "@/components/site/EmptyState";
import { CategoryIcon } from "@/components/site/CategoryIcon";
import { businessBySlugQuery } from "@/lib/queries";
import { categoryLabel } from "@/lib/constants";

export const Route = createFileRoute("/shops/$slug")({
  head: () => ({
    meta: [
      { title: "Local shop — LocalBiz Portal" },
      { name: "description", content: "Visit a local Vijayapura shop, see its products, address and contact details." },
      { property: "og:title", content: "Local shop — LocalBiz Portal" },
      { property: "og:description", content: "Products, address and contact details of a local Vijayapura shop." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ShopPage,
});

function ShopPage() {
  const { slug } = Route.useParams();
  const { data: shop, isLoading } = useQuery(businessBySlugQuery(slug));

  if (isLoading) return <div className="container-page py-10"><Skeleton className="h-72 rounded-2xl" /></div>;
  if (!shop) {
    return (
      <div className="container-page py-20">
        <EmptyState icon={Store} title="Shop not found" action={<Button asChild><Link to="/marketplace" search={{ view: "shops" }}>See all shops</Link></Button>} />
      </div>
    );
  }
  const listed = shop.products.filter((p) => p.is_active && !p.is_flagged);

  return (
    <div>
      <div className="relative h-64 overflow-hidden md:h-80">
        <ProductImage src={shop.cover_url} alt={shop.name} className="size-full" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy/80 via-navy/20 to-transparent" />
      </div>
      <div className="container-page -mt-24 relative">
        <div className="card-surface p-6 shadow-elevated md:p-8">
          <Button asChild variant="ghost" size="sm" className="-ml-2 mb-3">
            <Link to="/marketplace" search={{ view: "shops" }}><ArrowLeft /> All shops</Link>
          </Button>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-2xl">
              <div className="flex flex-wrap gap-2">
                <Badge variant="violet"><CategoryIcon category={shop.category} className="size-3" /> {categoryLabel(shop.category)}</Badge>
                {shop.is_demo && <DemoBadge label="Demo business" />}
              </div>
              <h1 className="mt-3 text-3xl font-bold text-navy md:text-4xl">{shop.name}</h1>
              <p className="mt-3 text-muted-foreground">{shop.description}</p>
            </div>
            <div className="grid gap-2 text-sm text-muted-foreground">
              <p className="flex items-center gap-2"><MapPin className="size-4 text-primary" /> {shop.address || shop.city}</p>
              {shop.phone && <p className="flex items-center gap-2"><Phone className="size-4 text-primary" /> {shop.phone}</p>}
            </div>
          </div>
        </div>
        <h2 className="mt-12 text-2xl font-bold text-navy">Products ({listed.length})</h2>
        {listed.length === 0 ? (
          <div className="mt-6"><EmptyState icon={Store} title="No products listed yet" /></div>
        ) : (
          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
            {listed.map((p) => (
              <ProductCard key={p.id} product={{ ...p, businesses: { id: shop.id, name: shop.name, slug: shop.slug, is_demo: shop.is_demo } }} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
