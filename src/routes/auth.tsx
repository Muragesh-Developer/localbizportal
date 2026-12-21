import { useEffect, useState, type ComponentProps } from "react";
import { createFileRoute, Link, useNavigate, useRouter } from "@tanstack/react-router";
import { z } from "zod";
import { CheckCircle2, Loader2, MailCheck, ShoppingBag, Store } from "lucide-react";
import { toast } from "sonner";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DemoLoginButtons } from "@/components/site/DemoLoginButtons";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";

type AuthSearch = { mode?: "login" | "register"; redirect?: string };

export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>): AuthSearch => {
    const out: AuthSearch = {};
    if (s["mode"] === "register" || s["mode"] === "login") out.mode = s["mode"];
    if (
      typeof s["redirect"] === "string" &&
      s["redirect"].startsWith("/") &&
      !s["redirect"].startsWith("//")
    ) {
      out.redirect = s["redirect"];
    }
    return out;
  },
  head: () => ({
    meta: [
      { title: "Sign in or Register — LocalBiz Portal" },
      {
        name: "description",
        content: "Create a seller or customer account on LocalBiz Portal, or sign in.",
      },
      { property: "og:title", content: "Sign in or Register — LocalBiz Portal" },
      {
        property: "og:description",
        content: "Create a seller or customer account on LocalBiz Portal.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, "Enter your full name").max(80),
    email: z.string().trim().email("Enter a valid email address"),
    phone: z
      .string()
      .trim()
      .regex(/^([6-9]\d{9})?$/, "Enter a valid 10-digit mobile number"),
    password: z.string().min(8, "Use at least 8 characters").max(72),
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, {
    message: "Passwords do not match",
    path: ["confirm"],
  });

const ROLE_OPTIONS: {
  value: "seller" | "customer";
  title: string;
  text: string;
  icon: typeof Store;
}[] = [
  {
    value: "customer",
    title: "As Customer",
    text: "Shop from local businesses",
    icon: ShoppingBag,
  },
  { value: "seller", title: "As Seller", text: "List your shop & products", icon: Store },
];

async function homeForUser(userId: string) {
  const { data } = await supabase.from("user_roles").select("role").eq("user_id", userId);
  const roles = (data ?? []).map((r) => r.role);
  if (roles.includes("admin")) return "/admin" as const;
  if (roles.includes("seller")) return "/seller" as const;
  return "/marketplace" as const;
}

function AuthPage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const router = useRouter();
  const { user, loading } = useAuth();
  const [mode, setMode] = useState<"login" | "register">(search.mode ?? "login");
  const [role, setRole] = useState<"seller" | "customer">("customer");
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmEmail, setConfirmEmail] = useState<string | null>(null);

  useEffect(() => {
    if (search.mode) setMode(search.mode);
  }, [search.mode]);

  async function goAfterLogin(userId: string) {
    if (search.redirect) {
      router.history.push(search.redirect);
      return;
    }
    await navigate({ to: await homeForUser(userId) });
  }

  async function handleLogin(form: FormData) {
    const parsed = loginSchema.safeParse({
      email: form.get("email"),
      password: form.get("password"),
    });
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.message])));
      return;
    }
    setErrors({});
    setBusy(true);
    const { data, error } = await supabase.auth.signInWithPassword(parsed.data);
    setBusy(false);
    if (error) {
      toast.error(
        error.message.includes("Email not confirmed")
          ? "Please confirm your email first — check your inbox."
          : "Incorrect email or password.",
      );
      return;
    }
    toast.success("Welcome back!");
    await goAfterLogin(data.user.id);
  }

  async function handleRegister(form: FormData) {
    const parsed = registerSchema.safeParse({
      fullName: form.get("fullName"),
      email: form.get("email"),
      phone: form.get("phone") ?? "",
      password: form.get("password"),
      confirm: form.get("confirm"),
    });
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.message])));
      return;
    }
    setErrors({});
    setBusy(true);
    const { data, error } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: {
        emailRedirectTo: window.location.origin,
        data: { full_name: parsed.data.fullName, phone: parsed.data.phone || null, role },
      },
    });
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    if (data.session && data.user) {
      toast.success("Account created!");
      await goAfterLogin(data.user.id);
    } else {
      setConfirmEmail(parsed.data.email);
    }
  }

  async function oauth(provider: "google" | "lovable") {
    const result = await lovable.auth.signInWithOAuth(provider, {
      redirect_uri: window.location.origin,
    });
    if (result.error) {
      toast.error("Sign-in failed. Please try again.");
      return;
    }
    if (result.redirected) return;
    const { data } = await supabase.auth.getUser();
    if (data.user) await goAfterLogin(data.user.id);
  }

  if (!loading && user && !confirmEmail) {
    return (
      <div className="container-page grid min-h-[60vh] place-items-center py-16">
        <div className="card-surface max-w-md p-8 text-center">
          <CheckCircle2 className="mx-auto size-10 text-success" />
          <h1 className="mt-4 text-2xl font-bold text-navy">You're signed in</h1>
          <p className="mt-2 text-sm text-muted-foreground">{user.email}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <Button onClick={() => void goAfterLogin(user.id)}>Go to my dashboard</Button>
            <Button asChild variant="outline">
              <Link to="/marketplace">Marketplace</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-hero">
      <div className="container-page grid gap-10 py-12 lg:grid-cols-2 lg:py-16">
        <div className="hidden flex-col justify-center lg:flex">
          <p className="eyebrow">Join the portal</p>
          <h1 className="mt-2 text-4xl font-bold text-navy">Join as a seller or customer</h1>
          <p className="mt-4 text-muted-foreground">
            Sellers get a shop, product manager and analytics. Customers get a local marketplace
            with cart and order history.
          </p>
          <ul className="mt-8 grid gap-3 text-sm">
            {[
              "Role-based access with secure database rules",
              "Demo payments only — no real money is charged",
              "Free learning course in English & Hindi",
            ].map((t) => (
              <li key={t} className="flex items-center gap-2 text-navy">
                <CheckCircle2 className="size-4 text-success" /> {t}
              </li>
            ))}
          </ul>
          <div className="card-surface mt-10 p-5">
            <p className="text-sm font-semibold text-navy">Demonstrating to teachers?</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Skip registration and use a ready-made demo account.
            </p>
            <div className="mt-4">
              <DemoLoginButtons />
            </div>
          </div>
        </div>

        <div className="card-surface mx-auto w-full max-w-md p-6 shadow-elevated sm:p-8">
          {confirmEmail ? (
            <div className="py-6 text-center">
              <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-primary-soft text-primary">
                <MailCheck className="size-7" />
              </span>
              <h2 className="mt-4 text-2xl font-bold text-navy">Check your email</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                We sent a confirmation link to{" "}
                <strong className="text-foreground">{confirmEmail}</strong>. Click it to activate
                your account, then sign in.
              </p>
              <Button
                className="mt-6"
                variant="outline"
                onClick={() => {
                  setConfirmEmail(null);
                  setMode("login");
                }}
              >
                Back to sign in
              </Button>
            </div>
          ) : (
            <>
              <Tabs
                value={mode}
                onValueChange={(v) => {
                  setMode(v as "login" | "register");
                  setErrors({});
                }}
              >
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="login">Sign in</TabsTrigger>
                  <TabsTrigger value="register">Register</TabsTrigger>
                </TabsList>
              </Tabs>

              <div className="mt-6 grid gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="google-btn w-full"
                  onClick={() => void oauth("google")}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    style={{ width: 18, height: 18 }}
                  >
                    <path
                      fill="#4285F4"
                      d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                    />
                  </svg>
                  Continue with Google
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={() => void oauth("lovable")}
                >
                  <LovableMark className="size-[18px]" />
                  Continue with Lovable
                </Button>
                <p className="text-center text-xs text-muted-foreground">
                  Google & Lovable sign-ins start as customer accounts.
                </p>
              </div>
              <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
                <span className="h-px flex-1 bg-border" /> or with email{" "}
                <span className="h-px flex-1 bg-border" />
              </div>

              {mode === "login" ? (
                <form
                  className="grid gap-4"
                  noValidate
                  onSubmit={(e) => {
                    e.preventDefault();
                    void handleLogin(new FormData(e.currentTarget));
                  }}
                >
                  <Field
                    label="Email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    error={errors["email"]}
                  />
                  <Field
                    label="Password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    error={errors["password"]}
                  />
                  <Button type="submit" size="lg" disabled={busy}>
                    {busy && <Loader2 className="animate-spin" />} Sign in
                  </Button>
                </form>
              ) : (
                <form
                  className="grid gap-4"
                  noValidate
                  onSubmit={(e) => {
                    e.preventDefault();
                    void handleRegister(new FormData(e.currentTarget));
                  }}
                >
                  <div>
                    <Label>Account type</Label>
                    <div
                      className="mt-2 grid grid-cols-2 gap-2"
                      role="radiogroup"
                      aria-label="Account type"
                    >
                      {ROLE_OPTIONS.map((r) => {
                        return (
                          <button
                            key={r.value}
                            type="button"
                            role="radio"
                            aria-checked={role === r.value}
                            onClick={() => setRole(r.value)}
                            className={cn(
                              "flex flex-col items-center gap-1 rounded-xl border p-3 text-center transition-all disabled:cursor-not-allowed disabled:opacity-50",
                              role === r.value
                                ? "border-primary bg-primary-soft text-primary ring-1 ring-primary"
                                : "hover:bg-muted",
                            )}
                          >
                            <r.icon className="size-5" />
                            <span className="text-sm font-semibold">{r.title}</span>
                            <span className="text-[0.65rem] leading-tight text-muted-foreground">
                              {r.text}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <Field
                    label="Full name"
                    name="fullName"
                    autoComplete="name"
                    error={errors["fullName"]}
                  />
                  <Field
                    label="Email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    error={errors["email"]}
                  />
                  <Field
                    label="Mobile number (optional)"
                    name="phone"
                    inputMode="numeric"
                    placeholder="9876543210"
                    error={errors["phone"]}
                  />
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field
                      label="Password"
                      name="password"
                      type="password"
                      autoComplete="new-password"
                      error={errors["password"]}
                    />
                    <Field
                      label="Confirm password"
                      name="confirm"
                      type="password"
                      autoComplete="new-password"
                      error={errors["confirm"]}
                    />
                  </div>
                  <Button type="submit" size="lg" disabled={busy}>
                    {busy && <Loader2 className="animate-spin" />} Register as{" "}
                    {role === "seller" ? "Seller" : "Customer"}
                  </Button>
                </form>
              )}
              <div className="mt-6 border-t pt-5 lg:hidden">
                <p className="mb-3 text-center text-xs text-muted-foreground">
                  Or try a demo account
                </p>
                <DemoLoginButtons layout="stack" />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  name,
  error,
  ...props
}: { label: string; name: string; error?: string | undefined } & ComponentProps<typeof Input>) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} name={name} aria-invalid={Boolean(error)} {...props} />
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
