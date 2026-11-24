import { Link } from "@tanstack/react-router";
import { Store } from "lucide-react";
import { APP_NAME } from "@/lib/constants";

export function Logo({ inverted = false }: { inverted?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label={`${APP_NAME} home`}>
      <span className="grid size-9 place-items-center rounded-xl bg-brand text-primary-foreground shadow-glow">
        <Store className="size-5" />
      </span>
      <span className="leading-tight">
        <span className={`block font-display text-[1.05rem] font-bold ${inverted ? "text-navy-foreground" : "text-navy"}`}>
          {APP_NAME}
        </span>
        <span className={`block text-[0.65rem] font-semibold uppercase tracking-[0.14em] ${inverted ? "text-navy-foreground/60" : "text-muted-foreground"}`}>
          Vijayapura · Demo
        </span>
      </span>
    </Link>
  );
}
