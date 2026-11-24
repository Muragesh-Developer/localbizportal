import { Link } from "@tanstack/react-router";
import { Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/site/EmptyState";

export function NoBusiness() {
  return (
    <EmptyState
      icon={Building2}
      title="Register your business first"
      description="Add your shop details to start listing products and receiving orders."
      action={<Button asChild><Link to="/seller/business">Register business</Link></Button>}
    />
  );
}
