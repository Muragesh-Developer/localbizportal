import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Code2,
  Database,
  GraduationCap,
  Layers,
  Lightbulb,
  Palette,
  ShieldCheck,
  Target,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/site/PageHeader";
import { COLLEGE, MENTOR, PROJECT_TITLE, TEAM } from "@/lib/constants";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About the Project — Local Business Promotion & Market Analytics Portal" },
      { name: "description", content: "Problem statement, proposed solution, expected outcomes, 3-month timeline, technology stack and team of the BLDEA's CET engineering project." },
      { property: "og:title", content: "About the Project — Local Business Promotion & Market Analytics Portal" },
      { property: "og:description", content: "Problem, solution, outcomes, timeline and team of the LocalBiz Portal engineering project." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AboutPage,
});

const OUTCOMES = [
  "Better online visibility",
  "Increased customer reach",
  "Digital learning for business owners",
  "Better understanding of market trends",
  "Reduced dependence on large platforms",
];

const TIMELINE = [
  { month: "Month 1", title: "Foundation", items: ["Research and requirements", "UI wireframes", "Login and database setup", "Clickable prototype"] },
  { month: "Month 2", title: "Core Features", items: ["Seller and buyer flows", "Product marketplace", "Payment demonstration"] },
  { month: "Month 3", title: "Final Development", items: ["Analytics dashboard", "Testing", "Bug fixing", "Final project demonstration"] },
];

const STACK = [
  { icon: Code2, title: "Frontend", text: "React.js with TypeScript, HTML & CSS (TanStack Start framework)" },
  { icon: Palette, title: "Styling", text: "Tailwind CSS design system with reusable components" },
  { icon: Layers, title: "Backend", text: "Server functions on Node-compatible runtime + database functions" },
  { icon: Database, title: "Database", text: "PostgreSQL (Lovable Cloud, built on Supabase) with row-level security" },
  { icon: ShieldCheck, title: "Authentication", text: "Supabase Authentication — email, Google and role-based access" },
  { icon: BarChart3, title: "Charts & icons", text: "Recharts for analytics, Lucide React icons" },
];

const MODULES = [
  "User authentication with seller, customer and admin roles",
  "Customer marketplace with search, filters, cart and checkout",
  "Seller dashboard for business, products and orders",
  "Market analytics dashboard with 6 interactive charts",
  "Bilingual Learning Centre: Go Online in 5 Steps",
  "Admin dashboard for users, listings and moderation",
];

function AboutPage() {
  return (
    <>
      <PageHeader eyebrow="About the project" title={PROJECT_TITLE} description={`Second-year engineering college project · ${COLLEGE}`} />
      <div className="container-page grid gap-16 py-14">
        <section className="grid gap-6 md:grid-cols-2">
          <div className="card-surface p-8">
            <span className="grid size-12 place-items-center rounded-2xl bg-destructive/10 text-destructive"><Target className="size-6" /></span>
            <h2 className="mt-5 text-2xl font-bold text-navy">Problem statement</h2>
            <p className="mt-3 text-muted-foreground">
              Many small local businesses depend mainly on offline customers and have limited digital visibility. They lack simple
              tools to show their products online, reach new customers and understand which products sell and why.
            </p>
          </div>
          <div className="card-surface p-8">
            <span className="grid size-12 place-items-center rounded-2xl bg-success-soft text-success"><Lightbulb className="size-6" /></span>
            <h2 className="mt-5 text-2xl font-bold text-navy">Proposed solution</h2>
            <p className="mt-3 text-muted-foreground">
              A digital portal that helps local businesses showcase their products, reach customers and understand market trends —
              combining a local marketplace, seller tools, analytics and a learning centre in one simple platform.
            </p>
          </div>
        </section>

        <section>
          <p className="eyebrow">Objectives & modules</p>
          <h2 className="mt-2 text-3xl font-bold text-navy">What we built</h2>
          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <ul className="card-surface grid gap-3 p-6">
              {MODULES.map((m) => (
                <li key={m} className="flex items-start gap-3 text-sm"><CheckCircle2 className="mt-0.5 size-5 shrink-0 text-primary" /> {m}</li>
              ))}
            </ul>
            <div className="card-surface p-6">
              <h3 className="font-semibold text-navy">Expected outcomes</h3>
              <ul className="mt-4 grid gap-3">
                {OUTCOMES.map((o, i) => (
                  <li key={o} className="flex items-center gap-3 rounded-xl bg-muted p-3 text-sm font-medium text-navy">
                    <span className="grid size-7 place-items-center rounded-lg bg-background font-display text-xs font-bold text-primary">{i + 1}</span> {o}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section>
          <p className="eyebrow">Development timeline</p>
          <h2 className="mt-2 text-3xl font-bold text-navy">Three-month plan</h2>
          <ol className="relative mt-10 grid gap-6 md:grid-cols-3">
            {TIMELINE.map((t, i) => (
              <li key={t.month} className="card-surface relative p-6">
                <div className="flex items-center gap-3">
                  <span className="grid size-10 place-items-center rounded-xl bg-brand font-display font-bold text-primary-foreground">{i + 1}</span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t.month}</p>
                    <h3 className="text-lg font-semibold text-navy">{t.title}</h3>
                  </div>
                </div>
                <ul className="mt-5 grid gap-2">
                  {t.items.map((it) => (
                    <li key={it} className="flex items-center gap-2 text-sm text-foreground"><CheckCircle2 className="size-4 text-success" /> {it}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </section>

        <section>
          <p className="eyebrow">Technology stack</p>
          <h2 className="mt-2 text-3xl font-bold text-navy">Simple, modern and maintainable</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {STACK.map((s) => (
              <div key={s.title} className="card-surface p-5">
                <s.icon className="size-6 text-primary" />
                <h3 className="mt-3 font-semibold text-navy">{s.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{s.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-3">
          <div className="card-surface p-6 lg:col-span-2">
            <h2 className="flex items-center gap-2 text-2xl font-bold text-navy"><Users className="size-6 text-primary" /> Project team</h2>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {TEAM.map((m) => (
                <div key={m.usn} className="flex items-center gap-3 rounded-xl border p-4">
                  <span className="grid size-11 place-items-center rounded-full bg-brand font-display font-bold text-primary-foreground">
                    {m.name.split(" ").map((w) => w[0]).join("").slice(0, 2)}
                  </span>
                  <div>
                    <p className="font-semibold text-navy">{m.name}</p>
                    <p className="font-mono text-xs text-muted-foreground">{m.usn}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="card-surface flex flex-col justify-between bg-navy-gradient p-6 text-navy-foreground">
            <div>
              <GraduationCap className="size-8" />
              <p className="mt-4 text-xs uppercase tracking-wider text-navy-foreground/60">Project mentor</p>
              <p className="text-xl font-bold">{MENTOR}</p>
              <p className="mt-4 text-sm text-navy-foreground/70">{COLLEGE}</p>
            </div>
            <Button asChild variant="secondary" className="mt-6 self-start">
              <Link to="/demo">Demo guide <ArrowRight /></Link>
            </Button>
          </div>
        </section>
      </div>
    </>
  );
}
