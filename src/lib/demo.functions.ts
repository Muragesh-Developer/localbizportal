import { createServerFn } from "@tanstack/react-start";

// Demo accounts used for the college demonstration. They are clearly marked as demo.
// No passwords are shared: the server creates a one-time sign-in token instead.
const DEMO_ACCOUNTS = {
  seller: { email: "demo.seller@example.com", full_name: "Mahesh Patil (Demo Seller)" },
  customer: { email: "demo.customer@example.com", full_name: "Ananya Kulkarni" },
} as const;

export const demoLogin = createServerFn({ method: "POST" })
  .inputValidator((input: { role: "seller" | "customer" }) => {
    if (input?.role !== "seller" && input?.role !== "customer") throw new Error("Invalid demo role");
    return input;
  })
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const account = DEMO_ACCOUNTS[data.role];

    // Create the demo account the first time (ignore "already exists").
    await supabaseAdmin.auth.admin.createUser({
      email: account.email,
      email_confirm: true,
      password: `${crypto.randomUUID()}Aa1!`,
      user_metadata: { role: data.role, full_name: account.full_name },
    });

    const { data: link, error } = await supabaseAdmin.auth.admin.generateLink({
      type: "magiclink",
      email: account.email,
    });
    const tokenHash = link?.properties?.hashed_token;
    if (error || !tokenHash || !link.user) {
      console.error("demoLogin failed", error);
      throw new Error("Demo sign-in is unavailable right now. Please try again.");
    }
    const userId = link.user.id;

    if (data.role === "seller") {
      await supabaseAdmin.from("user_roles").upsert({ user_id: userId, role: "seller" }, { onConflict: "user_id,role" });
      // The demo seller manages all 5 demo shops.
      await supabaseAdmin.from("businesses").update({ owner_id: userId }).eq("is_demo", true).is("owner_id", null);
    } else {
      await supabaseAdmin.from("user_roles").upsert({ user_id: userId, role: "customer" }, { onConflict: "user_id,role" });
      // Link the demo customer's past demo orders so order history is not empty.
      await supabaseAdmin
        .from("orders")
        .update({ customer_id: userId })
        .eq("is_demo", true)
        .is("customer_id", null)
        .eq("customer_name", "Ananya Kulkarni");
    }

    return { tokenHash };
  });
