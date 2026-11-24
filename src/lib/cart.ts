// Pure cart helpers (no React) so they are easy to read and test.

export type CartItem = {
  productId: string;
  name: string;
  price: number;
  imageUrl: string | null;
  businessId: string;
  businessName: string;
  stock: number;
  quantity: number;
};

/** A customer can buy at most this many units of one product per order. */
export const MAX_QTY_PER_ITEM = 20;

function clampQty(qty: number, stock: number): number {
  return Math.max(0, Math.min(qty, stock, MAX_QTY_PER_ITEM));
}

export function addToCart(items: CartItem[], item: Omit<CartItem, "quantity">, qty = 1): CartItem[] {
  const existing = items.find((i) => i.productId === item.productId);
  if (existing) {
    return items.map((i) =>
      i.productId === item.productId
        ? { ...i, ...item, quantity: clampQty(i.quantity + qty, item.stock) }
        : i,
    );
  }
  const quantity = clampQty(qty, item.stock);
  return quantity > 0 ? [...items, { ...item, quantity }] : items;
}

export function setQuantity(items: CartItem[], productId: string, qty: number): CartItem[] {
  if (qty <= 0) return removeFromCart(items, productId);
  return items.map((i) => (i.productId === productId ? { ...i, quantity: clampQty(qty, i.stock) } : i));
}

export function removeFromCart(items: CartItem[], productId: string): CartItem[] {
  return items.filter((i) => i.productId !== productId);
}

export function cartTotals(items: CartItem[]) {
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  return { itemCount, subtotal, delivery: 0, total: subtotal };
}

/** Each shop receives its own order, so checkout groups the cart by shop. */
export function groupByBusiness(items: CartItem[]) {
  const groups = new Map<string, { businessId: string; businessName: string; items: CartItem[]; subtotal: number }>();
  for (const item of items) {
    const g = groups.get(item.businessId) ?? {
      businessId: item.businessId,
      businessName: item.businessName,
      items: [],
      subtotal: 0,
    };
    g.items.push(item);
    g.subtotal += item.price * item.quantity;
    groups.set(item.businessId, g);
  }
  return [...groups.values()];
}
