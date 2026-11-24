import { createFileRoute, Link } from "@tanstack/react-router";
import { BarChart3, BookOpenCheck, FlaskConical, Package, ShieldCheck, ShoppingCart, Store, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/site/PageHeader";
import { DemoLoginButtons } from "@/components/site/DemoLoginButtons";
import { DemoBadge } from "@/components/site/DemoBadge";

export const Route = createFileRoute("/demo")({
  head: () => ({
    meta: [
      { title: "Demo Guide for Teachers — LocalBiz Portal" },
      { name: "description", content: "Step-by-step script to demonstrate the Local Business Promotion & Market Analytics Portal with one-click demo accounts." },
      { property: "og:title", content: "Demo Guide for Teachers — LocalBiz Portal" },
      { property: "og:description", content: "How to demonstrate the portal in 10 minutes with demo seller and customer accounts." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: DemoPage,
});

const SCRIPT = [
  { icon: ShoppingCart, who: "Customer", title: "Browse & buy", steps: ["Click “Try as Demo Customer”.", "Search “saree” or filter by Grocery, sort by price.", "Open a product, add 2 to cart, change quantity in the cart.", "Checkout → choose UPI → “Simulate successful payment”.", "See the order confirmation and order history."], link: { to: "/marketplace" as const, label: "Open marketplace" } },
  { icon: Store, who: "Seller", title: "Manage the shop", steps: ["Sign out, then click “Try as Demo Seller”.", "Overview shows total sales, orders, visits and charts.", "Products → Add product with a photo, edit price, delete.", "Orders → change the new order from Pending to Shipped.", "My business → edit shop details or register a new one."], link: { to: "/seller" as const, label: "Open seller dashboard" } },
  { icon: BarChart3, who: "Seller / Admin", title: "Market analytics", steps: ["Open Market analytics from the account menu.", "Show revenue, orders, customers and product views.", "Explain monthly, weekly, category and best-seller charts.", "Show growth: last 30 days vs previous 30 days.", "Note the DEMO DATA label on simulated orders."], link: { to: "/analytics" as const, label: "Open analytics" } },
  { icon: BookOpenCheck, who: "Anyone", title: "Learning centre", steps: ["Open “Go Online in 5 Steps”.", "Switch between English and हिंदी.", "Tick checklist items and answer the mini quiz.", "Mark the step complete and watch the progress bar."], link: { to: "/learn" as const, label: "Open learning centre" } },
  { icon: ShieldCheck, who: "Admin", title: "Administration", steps: ["Register with the “Admin” account type (first admin only).", "View users, businesses, listings and orders.", "Flag an inappropriate listing — it disappears from the marketplace.", "Grant seller or admin roles to other users."], link: { to: "/auth" as const, label: "Register admin" } },
];

function DemoPage() {
  return (
    <>
      <PageHeader eyebrow="Demonstration mode" title="Demo guide for teachers" description="Everything needed to present the project in about 10 minutes." actions={<DemoBadge label="Demo mode" />} />
      <div className="container-page grid gap-10 py-10">
        <div className="card-surface grid gap-6 p-6 md:grid-cols-2 md:p-8">
          <div>
            <h2 className="text-2xl font-bold text-navy">One-click demo accounts</h2>
            <p className="mt-2 text-muted-foreground">
              No passwords to remember. The demo seller manages the 5 sample Vijayapura shops; the demo customer already has past orders.
            </p>
            <div className="mt-5"><DemoLoginButtons /></div>
          </div>
          <div className="rounded-xl bg-warning-soft p-5 text-sm">
            <p className="flex items-center gap-2 font-semibold text-navy"><FlaskConical className="size-4 text-warning" /> What is simulated?</p>
            <ul className="mt-3 grid list-disc gap-1.5 pl-5 text-foreground">
              <li>5 demo businesses, 15 demo products, 10 demo orders and product views — each marked “Demo”.</li>
              <li>All payments (UPI QR, card) are a <strong>DEMO PAYMENT</strong>. No money moves.</li>
              <li>Everything else — sign-up, roles, products, cart, orders, analytics — is fully working and saved in the database.</li>
            </ul>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {SCRIPT.map((s, i) => (
            <div key={s.title} className="card-surface flex flex-col p-6">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-xl bg-primary-soft text-primary"><s.icon className="size-5" /></span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Part {i + 1} · {s.who}</p>
                  <h3 className="font-semibold text-navy">{s.title}</h3>
                </div>
              </div>
              <ol className="mt-4 grid list-decimal gap-1.5 pl-5 text-sm text-foreground">
                {s.steps.map((st) => <li key={st}>{st}</li>)}
              </ol>
              <Button asChild variant="soft" size="sm" className="mt-5 self-start"><Link to={s.link.to}>{s.link.label}</Link></Button>
            </div>
          ))}
          <div className="card-surface flex flex-col justify-center gap-3 bg-violet-soft p-6">
            <UserPlus className="size-7 text-violet" />
            <h3 className="font-semibold text-navy">Create real accounts too</h3>
            <p className="text-sm text-muted-foreground">Register your own seller account, list a product and place an order from a customer account to show the full flow live.</p>
            <Button asChild size="sm" className="self-start"><Link to="/auth" search={{ mode: "register" }}><Package /> Register</Link></Button>
          </div>
        </div>
      </div>
    </>
  );
}
