import { useEffect, useMemo, useState, type ReactNode } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { PackageSearch, Search, Store, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ProductCard } from "@/components/site/ProductCard";
import { BusinessCard } from "@/components/site/BusinessCard";
import { EmptyState } from "@/components/site/EmptyState";
import { PageHeader } from "@/components/site/PageHeader";
import { CategoryIcon } from "@/components/site/CategoryIcon";
import { businessesQuery, productsQuery } from "@/lib/queries";
import { CATEGORIES } from "@/lib/constants";
import { cn } from "@/lib/utils";

const SORTS = {
  featured: "Featured",
  "price-asc": "Price: Low to High",
  "price-desc": "Price: High to Low",
  name: "Name: A to Z",
} as const;
type SortKey = keyof typeof SORTS;

type MarketSearch = {
  q?: string | undefined;
  category?: string | undefined;
  sort?: SortKey | undefined;
  view?: "products" | "shops" | undefined;
};

export const Route = createFileRoute("/marketplace")({
  validateSearch: (s: Record<string, unknown>): MarketSearch => {
    const out: MarketSearch = {};
    if (typeof s["q"] === "string" && s["q"]) out.q = s["q"].slice(0, 80);
    if (typeof s["category"] === "string" && CATEGORIES.some((c) => c.value === s["category"])) out.category = s["category"];
    if (typeof s["sort"] === "string" && s["sort"] in SORTS) out.sort = s["sort"] as SortKey;
    if (s["view"] === "shops" || s["view"] === "products") out.view = s["view"];
    return out;
  },
  head: () => ({
    meta: [
      { title: "Marketplace — Shop Local Vijayapura Businesses | LocalBiz Portal" },
      { name: "description", content: "Browse local shops and products from Vijayapura — electronics, clothing, grocery, food, handicrafts and home products in INR." },
      { property: "og:title", content: "Marketplace — Shop Local Vijayapura Businesses" },
      { property: "og:description", content: "Search, filter and order products from local Vijayapura shops." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MarketplacePage,
});

function MarketplacePage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const products = useQuery(productsQuery());
  const businesses = useQuery(businessesQuery());
  const [text, setText] = useState(search.q ?? "");
  const view = search.view ?? "products";
  const sort = search.sort ?? "featured";

  // Update the URL shortly after the user stops typing.
  useEffect(() => {
    const t = setTimeout(() => {
      if ((search.q ?? "") !== text.trim()) {
        void navigate({ search: (prev) => ({ ...prev, q: text.trim() || undefined }), replace: true });
      }
    }, 300);
    return () => clearTimeout(t);
  }, [text, search.q, navigate]);

  const filteredProducts = useMemo(() => {
    const q = (search.q ?? "").toLowerCase();
    const list = (products.data ?? []).filter((p) => {
      const matchesCategory = !search.category || p.category === search.category;
      const matchesText =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        (p.businesses?.name.toLowerCase().includes(q) ?? false);
      return matchesCategory && matchesText;
    });
    const sorted = [...list];
    if (sort === "price-asc") sorted.sort((a, b) => Number(a.price) - Number(b.price));
    if (sort === "price-desc") sorted.sort((a, b) => Number(b.price) - Number(a.price));
    if (sort === "name") sorted.sort((a, b) => a.name.localeCompare(b.name));
    return sorted;
  }, [products.data, search.q, search.category, sort]);

  const filteredShops = useMemo(() => {
    const q = (search.q ?? "").toLowerCase();
    return (businesses.data ?? []).filter(
      (b) =>
        (!search.category || b.category === search.category) &&
        (!q || b.name.toLowerCase().includes(q) || b.description.toLowerCase().includes(q)),
    );
  }, [businesses.data, search.q, search.category]);

  const hasFilters = Boolean(search.q || search.category || search.sort);

  return (
    <>
      <PageHeader
        eyebrow="Marketplace"
        title="Shop local, support Vijayapura"
        description="Browse products and shops from local businesses. Sample shops are clearly marked as demo businesses."
      />
      <div className="container-page py-8">
        <div className="card-surface sticky top-[4.5rem] z-30 flex flex-col gap-3 p-3 md:flex-row md:items-center">
          <Tabs
            value={view}
            onValueChange={(v) => void navigate({ search: (prev) => ({ ...prev, view: v === "shops" ? "shops" : undefined }) })}
          >
            <TabsList>
              <TabsTrigger value="products"><PackageSearch className="size-4" /> Products</TabsTrigger>
              <TabsTrigger value="shops"><Store className="size-4" /> Shops</TabsTrigger>
            </TabsList>
          </Tabs>
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={view === "shops" ? "Search shops…" : "Search products, e.g. saree, jowar, headphones…"}
              className="pl-9"
              aria-label="Search"
            />
          </div>
          {view === "products" && (
            <Select
              value={sort}
              onValueChange={(v) => void navigate({ search: (prev) => ({ ...prev, sort: v === "featured" ? undefined : (v as SortKey) }) })}
            >
              <SelectTrigger className="md:w-52" aria-label="Sort products">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(SORTS).map(([k, label]) => (
                  <SelectItem key={k} value={k}>{label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <CategoryChip active={!search.category} onClick={() => void navigate({ search: (prev) => ({ ...prev, category: undefined }) })}>
            All categories
          </CategoryChip>
          {CATEGORIES.map((c) => (
            <CategoryChip
              key={c.value}
              active={search.category === c.value}
              onClick={() => void navigate({ search: (prev) => ({ ...prev, category: prev.category === c.value ? undefined : c.value }) })}
            >
              <CategoryIcon category={c.value} className="size-3.5" /> {c.label}
            </CategoryChip>
          ))}
          {hasFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setText("");
                void navigate({ search: (prev) => ({ view: prev.view }) });
              }}
            >
              <X /> Clear filters
            </Button>
          )}
        </div>

        <div className="mt-8">
          {view === "products" ? (
            products.isLoading ? (
              <Grid>{Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-80 rounded-xl" />)}</Grid>
            ) : products.isError ? (
              <EmptyState icon={PackageSearch} title="Couldn't load products" description="Please refresh the page." />
            ) : filteredProducts.length === 0 ? (
              <EmptyState icon={PackageSearch} title="No products found" description="Try another search word or category." />
            ) : (
              <>
                <p className="mb-4 text-sm text-muted-foreground">{filteredProducts.length} products</p>
                <Grid>{filteredProducts.map((p) => <ProductCard key={p.id} product={p} />)}</Grid>
              </>
            )
          ) : businesses.isLoading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-80 rounded-xl" />)}</div>
          ) : filteredShops.length === 0 ? (
            <EmptyState icon={Store} title="No shops found" description="Try another search word or category." />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredShops.map((b) => <BusinessCard key={b.id} business={b} productCount={b.products[0]?.count ?? 0} />)}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

function Grid({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">{children}</div>;
}

function CategoryChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
        active ? "border-primary bg-primary text-primary-foreground" : "bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}
