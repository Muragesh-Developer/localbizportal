import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  addToCart,
  cartTotals,
  removeFromCart,
  setQuantity,
  type CartItem,
} from "./cart";

const STORAGE_KEY = "localbiz-cart-v1";

type CartContextValue = {
  items: CartItem[];
  totals: ReturnType<typeof cartTotals>;
  add: (item: Omit<CartItem, "quantity">, qty?: number) => void;
  update: (productId: string, qty: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

/** Shopping cart saved in the browser so it survives page refreshes. */
export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setItems(JSON.parse(raw) as CartItem[]);
    } catch {
      // ignore broken storage
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, loaded]);

  const add = useCallback((item: Omit<CartItem, "quantity">, qty = 1) => setItems((cur) => addToCart(cur, item, qty)), []);
  const update = useCallback((id: string, qty: number) => setItems((cur) => setQuantity(cur, id, qty)), []);
  const remove = useCallback((id: string) => setItems((cur) => removeFromCart(cur, id)), []);
  const clear = useCallback(() => setItems([]), []);

  const value = useMemo(
    () => ({ items, totals: cartTotals(items), add, update, remove, clear }),
    [items, add, update, remove, clear],
  );
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
