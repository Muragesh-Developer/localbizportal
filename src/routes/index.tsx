import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  BarChart3,
  BookOpenCheck,
  CheckCircle2,
  Eye,
  LineChart,
  Megaphone,
  PackagePlus,
  ShoppingBag,
  Smartphone,
  Store,
  TrendingUp,
  UserPlus,
  Users,
  WifiOff,
} from "lucide-react";
import heroImage from "@/assets/hero.jpg";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { BusinessCard } from "@/components/site/BusinessCard";
import { ProductCard } from "@/components/site/ProductCard";
import { DemoLoginButtons } from "@/components/site/DemoLoginButtons";
import { CategoryIcon } from "@/components/site/CategoryIcon";
import { businessesQuery, productsQuery } from "@/lib/queries";
import { CATEGORIES } from "@/lib/constants";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "LocalBiz Portal — Empowering Local Businesses Through Digital Growth" },
      {
        name: "description",
        content:
          "Promote your products, connect with more customers and understand your market with one simple digital platform for Vijayapura's local businesses.",
      },
      { property: "og:title", content: "LocalBiz Portal — Empowering Local Businesses Through Digital Growth" },
      {
        property: "og:description",
        content: "One simple platform for local shops to sell online, reach customers and see market analytics.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

const OBJECTIVES = [
  {
    icon: Megaphone,
    title: "Promote Local Businesses",
    text: "Give every neighbourhood shop a professional online storefront with products, photos and prices.",
    tone: "bg-primary-soft text-primary",
  },
  {
    icon: BarChart3,
    title: "Provide Market Analysis",
    text: "Turn orders and product views into clear charts — revenue, best-sellers, categories and growth.",
    tone: "bg-violet-soft text-violet",
  },
  {
    icon: Users,
    title: "Increase Customer Reach",
    text: "Help nearby customers discover, compare and order from local sellers anytime, from any device.",
    tone: "bg-success-soft text-success",
  },
];

const PROBLEMS = [
  { icon: WifiOff, title: "Limited digital visibility", text: "Many shops are invisible online, so younger customers never find them." },
  { icon: Store, title: "Dependence on walk-in customers", text: "Sales stop when footfall drops — during rain, festivals elsewhere or exams." },
  { icon: Eye, title: "No view of market trends", text: "Owners decide stock by guesswork instead of data on what actually sells." },
  { icon: Smartphone, title: "Big platforms feel complex", text: "High fees and complicated onboarding keep small sellers away." },
];

const STEPS = [
  { icon: UserPlus, title: "Register", text: "Create a seller or customer account in under a minute." },
  { icon: PackagePlus, title: "List products", text: "Sellers add their shop, products, photos and prices in INR." },
  { icon: ShoppingBag, title: "Customers order", text: "Shoppers browse, add to cart and check out with demo UPI." },
  { icon: LineChart, title: "Track & grow", text: "Sellers manage orders and study analytics to grow sales." },
];

const OUTCOMES = [
  "Better online visibility for local shops",
  "Increased customer reach beyond walk-ins",
  "Digital learning for business owners",
  "Better understanding of market trends",
  "Reduced dependence on large platforms",
];

function HomePage() {
  const businesses = useQuery(businessesQuery());
  const products = useQuery(productsQuery());

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden bg-hero">
        <div className="container-page grid items-center gap-12 py-14 md:py-20 lg:grid-cols-2">
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
            <span className="inline-flex items-center gap-2 rounded-full border bg-background px-3 py-1 text-xs font-semibold text-primary shadow-card">
              <span className="size-1.5 rounded-full bg-success" /> Made for local shops of Vijayapura
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.08] text-navy md:text-5xl xl:text-6xl">
              Empowering Local Businesses Through <span className="text-brand">Digital Growth</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-muted-foreground">
              Promote your products, connect with more customers and understand your market with one simple digital platform.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link to="/auth" search={{ mode: "register" }}>
                  Get Started <ArrowRight />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/marketplace">Explore Marketplace</Link>
              </Button>
            </div>
            <dl className="mt-10 grid max-w-md grid-cols-3 gap-6">
              {[
                { k: "Local shops", v: businesses.data?.length ?? "—" },
                { k: "Products", v: products.data?.length ?? "—" },
                { k: "Categories", v: CATEGORIES.length },
              ].map((s) => (
                <div key={s.k}>
                  <dt className="text-xs font-medium text-muted-foreground">{s.k}</dt>
                  <dd className="font-display text-2xl font-bold text-navy">{s.v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="relative animate-in fade-in zoom-in-95 duration-700">
            <div className="card-surface overflow-hidden p-2 shadow-elevated">
              <img
                src={heroImage}
                alt="Illustration of a local shop owner connected to customers, analytics and UPI payments"
                className="w-full rounded-lg"
                width={1536}
                height={1024}
              />
            </div>
            <div className="card-surface absolute -bottom-5 left-4 hidden items-center gap-3 px-4 py-3 shadow-elevated sm:flex">
              <span className="grid size-9 place-items-center rounded-lg bg-success-soft text-success">
                <TrendingUp className="size-5" />
              </span>
              <div>
                <p className="text-xs text-muted-foreground">Live analytics</p>
                <p className="text-sm font-semibold text-navy">Sales, views & growth</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* OBJECTIVES */}
      <section className="container-page py-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">Project objectives</p>
          <h2 className="mt-2 text-3xl font-bold text-navy md:text-4xl">Three goals, one simple platform</h2>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {OBJECTIVES.map((o, i) => (
            <div key={o.title} className="card-surface card-hover p-7">
              <div className="flex items-center justify-between">
                <span className={`grid size-12 place-items-center rounded-2xl ${o.tone}`}>
                  <o.icon className="size-6" />
                </span>
                <span className="font-display text-4xl font-extrabold text-border">0{i + 1}</span>
              </div>
              <h3 className="mt-6 text-xl font-semibold text-navy">{o.title}</h3>
              <p className="mt-2 text-muted-foreground">{o.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="container-page">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {CATEGORIES.map((c) => (
            <Link
              key={c.value}
              to="/marketplace"
              search={{ category: c.value }}
              className="card-surface card-hover flex items-center gap-3 p-4"
            >
              <span className="grid size-10 place-items-center rounded-xl bg-primary-soft text-primary">
                <CategoryIcon category={c.value} className="size-5" />
              </span>
              <span className="text-sm font-semibold text-navy">{c.label}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* FEATURED BUSINESSES */}
      <section className="container-page py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Featured local businesses</p>
            <h2 className="mt-2 text-3xl font-bold text-navy">Shops from around Vijayapura</h2>
            <p className="mt-2 text-sm text-muted-foreground">Sample shops are clearly marked as demo businesses.</p>
          </div>
          <Button asChild variant="outline">
            <Link to="/marketplace" search={{ view: "shops" }}>View all shops <ArrowRight /></Link>
          </Button>
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {businesses.isLoading
            ? Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-80 rounded-xl" />)
            : businesses.data?.slice(0, 3).map((b) => (
                <BusinessCard key={b.id} business={b} productCount={b.products[0]?.count ?? 0} />
              ))}
        </div>
      </section>

      {/* POPULAR PRODUCTS */}
      <section className="border-y bg-muted/60 py-20">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Popular products</p>
              <h2 className="mt-2 text-3xl font-bold text-navy">Handpicked from local sellers</h2>
            </div>
            <Button asChild variant="outline">
              <Link to="/marketplace">Browse marketplace <ArrowRight /></Link>
            </Button>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
            {products.isLoading
              ? Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-80 rounded-xl" />)
              : products.data
                  ?.slice(0, 8)
                  .map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      </section>

      {/* WHY DIGITAL BOOST */}
      <section className="container-page py-20">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="eyebrow">The problem</p>
            <h2 className="mt-2 text-3xl font-bold text-navy md:text-4xl">Why local businesses need a digital boost</h2>
            <p className="mt-4 text-muted-foreground">
              Many small local businesses depend mainly on offline customers and have limited digital visibility. Customers
              increasingly search on their phones first — shops that are not online simply get missed.
            </p>
            <Button asChild variant="soft" className="mt-6">
              <Link to="/about">Read the full problem statement <ArrowRight /></Link>
            </Button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {PROBLEMS.map((p) => (
              <div key={p.title} className="card-surface p-5">
                <span className="grid size-10 place-items-center rounded-xl bg-violet-soft text-violet">
                  <p.icon className="size-5" />
                </span>
                <h3 className="mt-4 font-semibold text-navy">{p.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{p.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="container-page">
        <div className="rounded-3xl bg-navy-gradient px-6 py-14 text-navy-foreground md:px-12">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-navy-foreground/60">How the platform works</p>
            <h2 className="mt-2 text-3xl font-bold md:text-4xl">From shop counter to online orders in 4 steps</h2>
          </div>
          <ol className="mt-12 grid gap-6 md:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s.title} className="relative rounded-2xl border border-navy-foreground/10 bg-navy-foreground/5 p-6">
                <span className="text-xs font-bold text-navy-foreground/50">STEP {i + 1}</span>
                <span className="mt-3 grid size-11 place-items-center rounded-xl bg-navy-foreground/10">
                  <s.icon className="size-5" />
                </span>
                <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
                <p className="mt-1 text-sm text-navy-foreground/70">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* OUTCOMES + LEARNING */}
      <section className="container-page py-20">
        <div className="grid gap-6 lg:grid-cols-5">
          <div className="card-surface p-8 lg:col-span-3">
            <p className="eyebrow">Expected outcomes</p>
            <h2 className="mt-2 text-2xl font-bold text-navy md:text-3xl">What this project aims to achieve</h2>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {OUTCOMES.map((o) => (
                <li key={o} className="flex items-start gap-3 rounded-xl bg-muted p-4 text-sm font-medium text-navy">
                  <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-success" /> {o}
                </li>
              ))}
            </ul>
          </div>
          <div className="card-surface flex flex-col justify-between bg-violet-soft p-8 lg:col-span-2">
            <div>
              <span className="grid size-12 place-items-center rounded-2xl bg-background text-violet shadow-card">
                <BookOpenCheck className="size-6" />
              </span>
              <h3 className="mt-5 text-2xl font-bold text-navy">Go Online in 5 Steps</h3>
              <p className="mt-2 text-muted-foreground">
                A free, bilingual (English & हिंदी) course for shop owners — Udyam & GST, photos, platforms, UPI and promotion.
              </p>
            </div>
            <Button asChild className="mt-6 self-start">
              <Link to="/learn">Start learning <ArrowRight /></Link>
            </Button>
          </div>
        </div>
      </section>

      {/* DEMO CTA */}
      <section className="container-page">
        <div className="card-surface flex flex-col items-start justify-between gap-6 p-8 md:flex-row md:items-center md:p-10">
          <div>
            <h2 className="text-2xl font-bold text-navy">See it in action — no sign-up needed</h2>
            <p className="mt-2 text-muted-foreground">Open the portal as a demo seller or demo customer with one click.</p>
          </div>
          <DemoLoginButtons />
        </div>
      </section>
    </>
  );
}
