import { Link } from "@tanstack/react-router";
import { ArrowUpRight, MapPin } from "lucide-react";
import type { Tables } from "@/integrations/supabase/types";
import { categoryLabel } from "@/lib/constants";
import { Badge } from "@/components/ui/badge";
import { CategoryIcon } from "./CategoryIcon";
import { DemoBadge } from "./DemoBadge";
import { ProductImage } from "./ProductImage";

export function BusinessCard({ business, productCount }: { business: Tables<"businesses">; productCount?: number }) {
  return (
    <Link to="/shops/$slug" params={{ slug: business.slug }} className="card-surface card-hover group flex flex-col overflow-hidden">
      <div className="relative aspect-[16/9] overflow-hidden">
        <ProductImage src={business.cover_url} alt={business.name} className="size-full transition-transform duration-500 group-hover:scale-105" />
        {business.is_demo && (
          <div className="absolute right-3 top-3">
            <DemoBadge label="Demo business" />
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <div className="flex items-center gap-2">
          <Badge variant="violet">
            <CategoryIcon category={business.category} className="size-3" />
            {categoryLabel(business.category)}
          </Badge>
          {productCount !== undefined && <span className="text-xs text-muted-foreground">{productCount} products</span>}
        </div>
        <h3 className="flex items-start justify-between gap-2 text-lg font-semibold text-navy">
          {business.name}
          <ArrowUpRight className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary" />
        </h3>
        <p className="line-clamp-2 text-sm text-muted-foreground">{business.description}</p>
        <p className="mt-auto flex items-center gap-1.5 pt-2 text-xs text-muted-foreground">
          <MapPin className="size-3.5" /> {business.address || business.city}
        </p>
      </div>
    </Link>
  );
}
