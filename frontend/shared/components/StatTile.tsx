import { Card } from "@heroui/react";
import type { LucideIcon } from "lucide-react";

export function StatTile({ label, value, icon: Icon }: { label: string; value: number | string; icon: LucideIcon }) {
  return (
    <Card className="gap-2 p-4">
      <div className="flex items-center justify-between gap-2 text-muted">
        <span className="truncate text-xs font-medium">{label}</span>
        <Icon className="size-4 shrink-0" aria-hidden />
      </div>
      <p className="text-2xl font-bold sm:text-3xl">{value}</p>
    </Card>
  );
}
