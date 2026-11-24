import { describe, expect, it } from "vitest";
import { addToCart, cartTotals, groupByBusiness, setQuantity, type CartItem } from "@/lib/cart";
import { growthComparison, monthlySales, summarize, topProducts, weeklySales, type AnalyticsOrder } from "@/lib/analytics";
import { scoreQuiz, type QuizQuestion } from "@/lib/quiz";

const base: Omit<CartItem, "quantity"> = {
  productId: "p1",
  name: "Toor Dal",
  price: 165,
  imageUrl: null,
  businessId: "b1",
  businessName: "Kirana",
  stock: 5,
};

describe("cart rules", () => {
  it("never adds more than the available stock", () => {
    expect(addToCart([], base, 7)[0]?.quantity).toBe(5);
  });
  it("caps one product at 20 units per order", () => {
    expect(addToCart([], { ...base, stock: 100 }, 25)[0]?.quantity).toBe(20);
  });
  it("removes an item when quantity is set to 0", () => {
    expect(setQuantity(addToCart([], base, 2), "p1", 0)).toHaveLength(0);
  });
  it("totals price × quantity with free delivery", () => {
    const items = addToCart(addToCart([], { ...base, price: 1499, stock: 10 }, 2), { ...base, productId: "p2", price: 325 }, 1);
    expect(cartTotals(items)).toEqual({ itemCount: 3, subtotal: 3323, delivery: 0, total: 3323 });
  });
  it("creates one order group per shop", () => {
    const items = addToCart(addToCart([], base, 1), { ...base, productId: "p2", businessId: "b2", businessName: "Crafts" }, 1);
    expect(groupByBusiness(items)).toHaveLength(2);
  });
});

const now = new Date("2026-11-24T12:00:00Z");
const daysAgo = (d: number) => new Date(now.getTime() - d * 86400000).toISOString();
const order = (o: Partial<AnalyticsOrder>): AnalyticsOrder => ({
  id: Math.random().toString(),
  created_at: daysAgo(1),
  total: 0,
  status: "delivered",
  customer_id: null,
  customer_name: "A",
  is_demo: false,
  order_items: [],
  ...o,
});

describe("analytics rules", () => {
  it("excludes cancelled orders from revenue but counts them as orders", () => {
    const s = summarize([order({ total: 1000 }), order({ total: 500, status: "cancelled", customer_name: "B" })], []);
    expect(s.revenue).toBe(1000);
    expect(s.orders).toBe(2);
    expect(s.customers).toBe(2);
  });
  it("puts an order from 3 days ago in this week's bar", () => {
    const w = weeklySales([order({ total: 750, created_at: daysAgo(3) })], now);
    expect(w.at(-1)?.revenue).toBe(750);
  });
  it("groups revenue by calendar month", () => {
    const m = monthlySales([order({ total: 300, created_at: "2026-11-02T10:00:00Z" }), order({ total: 200, created_at: "2026-10-15T10:00:00Z" })], now);
    expect(m.at(-1)).toEqual({ label: "Nov", revenue: 300, orders: 1 });
    expect(m.at(-2)).toEqual({ label: "Oct", revenue: 200, orders: 1 });
  });
  it("compares the last 30 days with the previous 30 days", () => {
    const g = growthComparison([order({ total: 2000, created_at: daysAgo(5) }), order({ total: 1000, created_at: daysAgo(40) })], now);
    expect(g.rows[0]?.change).toBe(100);
  });
  it("ranks best-sellers by units sold", () => {
    const t = topProducts([
      order({ order_items: [{ product_name: "Thali", category: "Food", unit_price: 149, quantity: 4 }, { product_name: "Vase", category: "Handicrafts", unit_price: 2200, quantity: 1 }] }),
    ]);
    expect(t[0]?.name).toBe("Thali");
  });
});

const q: QuizQuestion = { q: { en: "", hi: "" }, options: [{ en: "a", hi: "a" }, { en: "b", hi: "b" }], answer: 0 };
describe("learning quiz", () => {
  it("passes with 2 of 3 correct", () => {
    expect(scoreQuiz([q, q, q], [0, 0, 1]).passed).toBe(true);
  });
  it("fails with 1 of 3 correct", () => {
    expect(scoreQuiz([q, q, q], [0, 1, 1]).passed).toBe(false);
  });
});
