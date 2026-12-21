import { Link } from "@tanstack/react-router";
import { Home, ShoppingBag, ShoppingCart, UserRound, Store } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useCart } from "@/lib/cart-store";

export function PhoneNavigation() {
  const { user, isSeller } = useAuth();
  const { totals } = useCart();
  const items = [
    { to: "/", label: "Home", icon: Home },
    { to: "/marketplace", label: "Shop", icon: ShoppingBag },
    {
      to: "/cart",
      label: totals.itemCount ? `Cart (${totals.itemCount})` : "Cart",
      icon: ShoppingCart,
    },
    {
      to: user && isSeller ? "/seller" : user ? "/orders" : "/learn",
      label: user && isSeller ? "Seller" : user ? "Orders" : "Learn",
      icon: Store,
    },
    { to: user ? "/account" : "/auth", label: "Account", icon: UserRound },
  ] as const;
  return (
    <nav
      aria-label="Phone navigation"
      className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t bg-background pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      {items.map(({ to, label, icon: Icon }) => (
        <Link
          key={to}
          to={to}
          activeOptions={{ exact: true }}
          className="flex min-w-0 flex-col items-center gap-1 px-1 py-3 text-[10px] font-semibold text-muted-foreground"
          activeProps={{ className: "text-primary bg-primary-soft" }}
        >
          <Icon className="size-5" />
          {label}
        </Link>
      ))}
    </nav>
  );
}
