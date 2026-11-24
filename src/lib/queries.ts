// All database reads used by pages, written as TanStack Query options.
import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export const PRODUCT_SELECT = "*, businesses(id, name, slug, is_demo)";

export const productsQuery = () =>
  queryOptions({
    queryKey: ["products", "public"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("products")
        .select(PRODUCT_SELECT)
        .eq("is_active", true)
        .eq("is_flagged", false)
        .order("created_at", { ascending: true })
        .order("name", { ascending: true });
      if (error) throw error;
      return data;
    },
  });

export const businessesQuery = () =>
  queryOptions({
    queryKey: ["businesses", "public"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("businesses")
        .select("*, products(count)")
        .eq("is_active", true)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data;
    },
  });

export const productQuery = (id: string) =>
  queryOptions({
    queryKey: ["product", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("products")
        .select("*, businesses(*)")
        .eq("id", id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

export const reviewsQuery = (productId: string) =>
  queryOptions({
    queryKey: ["reviews", productId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("reviews")
        .select("*")
        .eq("product_id", productId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

export const businessBySlugQuery = (slug: string) =>
  queryOptions({
    queryKey: ["business", slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("businesses")
        .select("*, products(*)")
        .eq("slug", slug)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

export const ORDER_SELECT = "*, order_items(*), businesses(name, slug)";

export type ProductWithBusiness = Tables<"products"> & {
  businesses: { id: string; name: string; slug: string; is_demo: boolean } | null;
};
