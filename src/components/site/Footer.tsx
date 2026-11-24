import { Link } from "@tanstack/react-router";
import { GraduationCap } from "lucide-react";
import { COLLEGE, MENTOR, PROJECT_TITLE, TEAM } from "@/lib/constants";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="mt-24 bg-navy-gradient text-navy-foreground">
      <div className="container-page grid gap-10 py-14 md:grid-cols-12">
        <div className="md:col-span-5">
          <Logo inverted />
          <p className="mt-4 max-w-sm text-sm text-navy-foreground/70">
            {PROJECT_TITLE} — helping local shops of Vijayapura sell online and understand their market.
          </p>
          <p className="mt-6 flex items-start gap-2 text-xs text-navy-foreground/60">
            <GraduationCap className="mt-0.5 size-4 shrink-0" />
            Second-year engineering project · {COLLEGE} · Mentor: {MENTOR}
          </p>
        </div>
        <div className="md:col-span-3">
          <h4 className="text-sm font-semibold">Explore</h4>
          <ul className="mt-4 grid gap-2 text-sm text-navy-foreground/70">
            <li><Link to="/marketplace" className="hover:text-navy-foreground">Marketplace</Link></li>
            <li><Link to="/marketplace" search={{ view: "shops" }} className="hover:text-navy-foreground">Local shops</Link></li>
            <li><Link to="/learn" className="hover:text-navy-foreground">Go Online in 5 Steps</Link></li>
            <li><Link to="/about" className="hover:text-navy-foreground">About the project</Link></li>
            <li><Link to="/demo" className="hover:text-navy-foreground">Demo guide for teachers</Link></li>
          </ul>
        </div>
        <div className="md:col-span-4">
          <h4 className="text-sm font-semibold">Project team</h4>
          <ul className="mt-4 grid gap-2 text-sm text-navy-foreground/70">
            {TEAM.map((m) => (
              <li key={m.usn} className="flex justify-between gap-4">
                <span>{m.name}</span>
                <span className="font-mono text-xs text-navy-foreground/50">{m.usn}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-navy-foreground/10">
        <div className="container-page flex flex-col gap-2 py-5 text-xs text-navy-foreground/50 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} LocalBiz Portal · Academic prototype</p>
          <p>Shops marked “Demo” and all payments are simulated for demonstration.</p>
        </div>
      </div>
    </footer>
  );
}
