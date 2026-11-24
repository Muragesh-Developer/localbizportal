import { FlaskConical } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function DemoBadge({ label = "Demo" }: { label?: string }) {
  return (
    <Badge variant="demo">
      <FlaskConical className="size-3" />
      {label}
    </Badge>
  );
}
