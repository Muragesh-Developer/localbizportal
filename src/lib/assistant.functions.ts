import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { partsSchema } from "./assistant";
export const listAssistantThreads = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("assistant_threads")
      .select("id,title,created_at")
      .eq("user_id", context.userId)
      .order("created_at", { ascending: false })
      .order("id")
      .limit(50);
    if (error) throw new Error("Could not load your conversations.");
    return data;
  });
export const createAssistantThread = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("assistant_threads")
      .insert({ user_id: context.userId })
      .select("id")
      .single();
    if (error) throw new Error("Could not create a conversation.");
    return data;
  });
export const getAssistantMessages = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ threadId: z.string().uuid() }).parse(data))
  .handler(async ({ context, data }) => {
    const { data: thread, error: threadError } = await context.supabase
      .from("assistant_threads")
      .select("id,title,generation_started_at")
      .eq("id", data.threadId)
      .eq("user_id", context.userId)
      .single();
    if (threadError) throw new Error("Conversation not found.");
    const { data: messages, error } = await context.supabase
      .from("assistant_messages")
      .select("id,role,parts,created_at")
      .eq("thread_id", data.threadId)
      .order("created_at", { ascending: false })
      .order("id")
      .limit(100);
    if (error) throw new Error("Could not load messages.");
    return {
      thread,
      messages: messages
        .reverse()
        .map((x) => ({
          id: x.id,
          role: x.role === "user" ? ("user" as const) : ("assistant" as const),
          parts: partsSchema.parse(x.parts),
        })),
    };
  });
