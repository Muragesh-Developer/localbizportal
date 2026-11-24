// Shared constants used across the whole app.

export const APP_NAME = "LocalBiz Portal";
export const PROJECT_TITLE = "Local Business Promotion & Market Analytics Portal";

export const CATEGORIES = [
  { value: "Electronics", label: "Electronics", hi: "इलेक्ट्रॉनिक्स" },
  { value: "Clothing", label: "Clothing", hi: "कपड़े" },
  { value: "Grocery", label: "Grocery", hi: "किराना" },
  { value: "Food", label: "Food", hi: "भोजन" },
  { value: "Handicrafts", label: "Handicrafts", hi: "हस्तशिल्प" },
  { value: "Home", label: "Home Products", hi: "घरेलू सामान" },
] as const;

export type Category = (typeof CATEGORIES)[number]["value"];

export function categoryLabel(value: string): string {
  return CATEGORIES.find((c) => c.value === value)?.label ?? value;
}

export const ORDER_STATUSES = ["pending", "confirmed", "shipped", "delivered", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_LABELS: Record<string, string> = {
  upi: "UPI (Demo)",
  card: "Card (Demo)",
  cod: "Cash on Delivery",
};

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

/** Formats a number as Indian Rupees, e.g. 11999 -> "₹11,999". */
export function formatINR(value: number | string | null | undefined): string {
  return inr.format(Number(value ?? 0));
}

export function formatDate(value: string | Date): string {
  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export const TEAM = [
  { name: "Udayeshwarayya Hiremath", usn: "2BL25CI054" },
  { name: "Muragesh Bangi", usn: "2BL25CI028" },
  { name: "Sevant Kumar", usn: "2BL25CI042" },
  { name: "Koteppa Kotre", usn: "2BL25CI022" },
];
export const COLLEGE = "BLDEA's V P Dr P G Halakatti College of Engineering & Technology, Vijayapur";
export const MENTOR = "Mrs. Poornima Mamadapur";
