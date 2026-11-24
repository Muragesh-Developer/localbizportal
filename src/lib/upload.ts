import { supabase } from "@/integrations/supabase/client";

const FIVE_YEARS = 60 * 60 * 24 * 365 * 5;

/**
 * Uploads an image into the signed-in user's folder and returns a long-lived
 * link that shoppers can use to view it.
 */
export async function uploadImage(file: File, userId: string): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("Please choose an image file");
  if (file.size > 5 * 1024 * 1024) throw new Error("Image must be smaller than 5 MB");
  const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
  const path = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage.from("product-images").upload(path, file, {
    contentType: file.type,
    upsert: false,
  });
  if (error) throw error;
  const { data, error: signError } = await supabase.storage
    .from("product-images")
    .createSignedUrl(path, FIVE_YEARS);
  if (signError || !data) throw signError ?? new Error("Could not create image link");
  return data.signedUrl;
}
