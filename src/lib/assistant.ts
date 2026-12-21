import { z } from "zod";
export const assistantInput = z.object({
  threadId: z.string().uuid(),
  text: z.string().trim().min(1).max(1500),
});
export type ShopMatch = {
  id: string;
  product: string;
  price: number;
  shop: string;
  slug: string;
  address: string;
  city: string;
  isDemo: boolean;
  stock: number;
};
export type AssistantPart = { type: "text"; text: string } | { type: "shops"; shops: ShopMatch[] };
export type AssistantMessage = { id: string; role: "user" | "assistant"; parts: AssistantPart[] };
export const partsSchema = z.array(
  z.discriminatedUnion("type", [
    z.object({ type: z.literal("text"), text: z.string() }),
    z.object({
      type: z.literal("shops"),
      shops: z.array(
        z.object({
          id: z.string(),
          product: z.string(),
          price: z.number(),
          shop: z.string(),
          slug: z.string(),
          address: z.string(),
          city: z.string(),
          isDemo: z.boolean(),
          stock: z.number(),
        }),
      ),
    }),
  ]),
);
export function cosineSimilarity(a: number[], b: number[]) {
  if (!a.length || a.length !== b.length) return 0;
  let dot = 0,
    aa = 0,
    bb = 0;
  for (let i = 0; i < a.length; i++) {
    const x = a[i] ?? 0,
      y = b[i] ?? 0;
    dot += x * y;
    aa += x * x;
    bb += y * y;
  }
  return aa && bb ? dot / Math.sqrt(aa * bb) : 0;
}
export function rankShops(query: number[], candidates: { shop: ShopMatch; vector: number[] }[]) {
  return candidates
    .map((x) => ({ ...x, score: cosineSimilarity(query, x.vector) }))
    .filter((x) => x.score >= 0.5)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map((x) => x.shop);
}
export function locationSearchUrl(shop: Pick<ShopMatch, "address" | "city" | "isDemo" | "shop">) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(shop.isDemo ? `${shop.address}, ${shop.city}` : `${shop.shop}, ${shop.address}, ${shop.city}`)}`;
}
export function canUseSellerTools(roles: string[]) {
  return roles.includes("seller");
}
export function signupRole(requested: string) {
  return requested === "seller" ? "seller" : "customer";
}
