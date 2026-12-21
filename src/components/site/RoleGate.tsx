import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Loader2, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth, type AppRole } from "@/lib/auth";

/**
 * Shows children only for users with one of the allowed roles.
 * This only hides screens — the database security rules enforce real access.
 */
export function RoleGate({
  allow,
  children,
  title,
}: {
  allow: AppRole[];
  children: ReactNode;
  title: string;
}) {
  const { roles, loading } = useAuth();
  if (loading) {
    return (
      <div className="grid min-h-[50vh] place-items-center text-muted-foreground">
        <Loader2 className="size-6 animate-spin" />
      </div>
    );
  }
  if (!roles.some((r) => allow.includes(r))) {
    return (
      <div className="container-page py-20">
        <div className="card-surface mx-auto max-w-lg p-8 text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-warning-soft text-warning">
            <ShieldAlert className="size-7" />
          </span>
          <h1 className="mt-4 text-2xl font-bold text-navy">{title} access only</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {allow.includes("seller")
              ? "This area is only for seller accounts. Your customer account can browse shops, purchase products and view orders."
              : "This area is only for authorised administrators."}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <Button asChild variant="outline">
              <Link to="/demo">Open demo guide</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }
  return <>{children}</>;
}
