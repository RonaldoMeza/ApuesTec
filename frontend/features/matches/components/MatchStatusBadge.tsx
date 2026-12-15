import { Chip } from "@heroui/react";
import { Ban, CalendarClock, CircleCheck, Lock } from "lucide-react";

const STATUS = {
  SCHEDULED: { label: "Programado", color: "accent", icon: CalendarClock },
  LOCKED: { label: "Bloqueado", color: "warning", icon: Lock },
  FINISHED: { label: "Finalizado", color: "success", icon: CircleCheck },
  CANCELLED: { label: "Cancelado", color: "danger", icon: Ban },
} as const;

export function MatchStatusBadge({ status }: { status: string }) {
  const config = STATUS[status as keyof typeof STATUS] ?? STATUS.SCHEDULED;
  const Icon = config.icon;
  return (
    <Chip size="sm" variant="soft" color={config.color} className="shrink-0 gap-1">
      <Icon className="size-3" aria-hidden />
      {config.label}
    </Chip>
  );
}
