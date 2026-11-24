// Pure analytics calculations. Every chart on the analytics dashboard is
// computed from real orders and product views using these functions.

export type AnalyticsOrderItem = {
  product_name: string;
  category: string;
  unit_price: number | string;
  quantity: number;
};

export type AnalyticsOrder = {
  id: string;
  created_at: string;
  total: number | string;
  status: string;
  customer_id: string | null;
  customer_name: string;
  is_demo: boolean;
  order_items: AnalyticsOrderItem[];
};

export type AnalyticsView = { created_at: string };

const DAY = 24 * 60 * 60 * 1000;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Cancelled orders never count towards revenue or sales. */
export function countedOrders(orders: AnalyticsOrder[]) {
  return orders.filter((o) => o.status !== "cancelled");
}

function customerKey(o: AnalyticsOrder) {
  return o.customer_id ?? `name:${o.customer_name.trim().toLowerCase()}`;
}

export function summarize(orders: AnalyticsOrder[], views: AnalyticsView[]) {
  const valid = countedOrders(orders);
  const revenue = valid.reduce((s, o) => s + Number(o.total), 0);
  const customers = new Set(orders.map(customerKey)).size;
  return {
    revenue,
    orders: orders.length,
    customers,
    views: views.length,
    avgOrderValue: valid.length ? Math.round(revenue / valid.length) : 0,
    conversionRate: views.length ? Math.round((orders.length / views.length) * 1000) / 10 : 0,
  };
}

export function monthlySales(orders: AnalyticsOrder[], now: Date, months = 6) {
  const buckets = Array.from({ length: months }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (months - 1 - i), 1);
    return { key: `${d.getFullYear()}-${d.getMonth()}`, label: MONTHS[d.getMonth()] ?? "", revenue: 0, orders: 0 };
  });
  for (const o of countedOrders(orders)) {
    const d = new Date(o.created_at);
    const b = buckets.find((x) => x.key === `${d.getFullYear()}-${d.getMonth()}`);
    if (b) {
      b.revenue += Number(o.total);
      b.orders += 1;
    }
  }
  return buckets.map(({ label, revenue, orders }) => ({ label, revenue, orders }));
}

/** Revenue for each of the last `weeks` weeks (oldest first, current week last). */
export function weeklySales(orders: AnalyticsOrder[], now: Date, weeks = 8) {
  const end = now.getTime();
  const buckets = Array.from({ length: weeks }, (_, i) => ({
    label: i === weeks - 1 ? "This wk" : `W-${weeks - 1 - i}`,
    revenue: 0,
    orders: 0,
  }));
  for (const o of countedOrders(orders)) {
    const ageDays = (end - new Date(o.created_at).getTime()) / DAY;
    const idx = weeks - 1 - Math.floor(ageDays / 7);
    const b = buckets[idx];
    if (ageDays >= 0 && b) {
      b.revenue += Number(o.total);
      b.orders += 1;
    }
  }
  return buckets;
}

export function topProducts(orders: AnalyticsOrder[], limit = 5) {
  const map = new Map<string, { name: string; units: number; revenue: number }>();
  for (const o of countedOrders(orders)) {
    for (const it of o.order_items) {
      const row = map.get(it.product_name) ?? { name: it.product_name, units: 0, revenue: 0 };
      row.units += it.quantity;
      row.revenue += Number(it.unit_price) * it.quantity;
      map.set(it.product_name, row);
    }
  }
  return [...map.values()].sort((a, b) => b.units - a.units || b.revenue - a.revenue).slice(0, limit);
}

export function categorySales(orders: AnalyticsOrder[]) {
  const map = new Map<string, number>();
  for (const o of countedOrders(orders)) {
    for (const it of o.order_items) {
      map.set(it.category, (map.get(it.category) ?? 0) + Number(it.unit_price) * it.quantity);
    }
  }
  return [...map.entries()].map(([category, revenue]) => ({ category, revenue })).sort((a, b) => b.revenue - a.revenue);
}

/** Daily product views and orders for the last `days` days. */
export function customerActivity(orders: AnalyticsOrder[], views: AnalyticsView[], now: Date, days = 30) {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (days - 1)).getTime();
  const buckets = Array.from({ length: days }, (_, i) => {
    const d = new Date(start + i * DAY);
    return { label: `${d.getDate()} ${MONTHS[d.getMonth()]}`, views: 0, orders: 0 };
  });
  const idx = (iso: string) => Math.floor((new Date(iso).getTime() - start) / DAY);
  for (const v of views) {
    const b = buckets[idx(v.created_at)];
    if (b) b.views += 1;
  }
  for (const o of orders) {
    const b = buckets[idx(o.created_at)];
    if (b) b.orders += 1;
  }
  return buckets;
}

function pctChange(current: number, previous: number) {
  if (previous === 0) return current > 0 ? 100 : 0;
  return Math.round(((current - previous) / previous) * 100);
}

/** Compares the last 30 days with the 30 days before that. */
export function growthComparison(orders: AnalyticsOrder[], now: Date) {
  const t = now.getTime();
  const inRange = (o: AnalyticsOrder, from: number, to: number) => {
    const age = (t - new Date(o.created_at).getTime()) / DAY;
    return age >= from && age < to;
  };
  const current = orders.filter((o) => inRange(o, 0, 30));
  const previous = orders.filter((o) => inRange(o, 30, 60));
  const stats = (list: AnalyticsOrder[]) => ({
    revenue: countedOrders(list).reduce((s, o) => s + Number(o.total), 0),
    orders: list.length,
    customers: new Set(list.map(customerKey)).size,
  });
  const c = stats(current);
  const p = stats(previous);
  return {
    current: c,
    previous: p,
    rows: [
      { metric: "Revenue (₹)", current: c.revenue, previous: p.revenue, change: pctChange(c.revenue, p.revenue) },
      { metric: "Orders", current: c.orders, previous: p.orders, change: pctChange(c.orders, p.orders) },
      { metric: "Customers", current: c.customers, previous: p.customers, change: pctChange(c.customers, p.customers) },
    ],
  };
}
