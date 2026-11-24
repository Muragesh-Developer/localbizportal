import { Armchair, Brush, Carrot, LayoutGrid, Shirt, Smartphone, UtensilsCrossed, type LucideIcon } from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  Electronics: Smartphone,
  Clothing: Shirt,
  Grocery: Carrot,
  Food: UtensilsCrossed,
  Handicrafts: Brush,
  Home: Armchair,
};

export function CategoryIcon({ category, className }: { category: string; className?: string }) {
  const Icon = ICONS[category] ?? LayoutGrid;
  return <Icon className={className} />;
}
