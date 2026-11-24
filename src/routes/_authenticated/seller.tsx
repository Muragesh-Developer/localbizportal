import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { BarChart3, Building2, LayoutDashboard, Package, ShoppingBag } from "lucide-react";
import { RoleGate } from "@/components/site/RoleGate";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/_authenticated/seller")({
  head: () => ({
    meta: [
      { title: "Seller Dashboard — LocalBiz Portal" },
      { name: "description", content: "Manage your shop, products, orders and sales on LocalBiz Portal." },
      { property: "og:title", content: "Seller Dashboard — LocalBiz Portal" },
      { property: "og:description", content: "Manage your shop, products, orders and sales." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SellerLayout,
});

const TABS = [
  { to: "/seller", label: "Overview", icon: LayoutDashboard, exact: true },
  { to: "/seller/products", label: "Products", icon: Package, exact: false },
  { to: "/seller/orders", label: "Orders", icon: ShoppingBag, exact: false },
  { to: "/seller/business", label: "My business", icon: Building2, exact: false },
] as const;

function SellerLayout() {
  const { profile } = useAuth();
  return (
    <RoleGate allow={["seller"]} title="Seller">
      <div className="border-b bg-hero">
        <div className="container-page pt-8">
          <p className="eyebrow">Seller dashboard</p>
          <h1 className="mt-1 text-2xl font-bold text-navy md:text-3xl">Namaste, {profile?.full_name?.split(" ")[0] || "Seller"} 👋</h1>
          <nav className="-mb-px mt-6 flex gap-1 overflow-x-auto">
            {TABS.map((t) => (
              <Link
                key={t.to}
                to={t.to}
                activeOptions={{ exact: t.exact }}
                className="flex shrink-0 items-center gap-2 border-b-2 border-transparent px-4 py-3 text-sm font-medium text-muted-foreground hover:text-foreground"
                activeProps={{ className: "border-primary text-primary" }}
              >
                <t.icon className="size-4" /> {t.label}
              </Link>
            ))}
            <Link to="/analytics" className="flex shrink-0 items-center gap-2 border-b-2 border-transparent px-4 py-3 text-sm font-medium text-muted-foreground hover:text-foreground">
              <BarChart3 className="size-4" /> Full analytics
            </Link>
          </nav>
        </div>
      </div>
      <div className="container-page py-8">
        <Outlet />
      </div>
    </RoleGate>
  );
}
