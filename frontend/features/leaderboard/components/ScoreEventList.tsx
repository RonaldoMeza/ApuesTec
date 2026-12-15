import { Card } from "@heroui/react";
import { Clock, Flame, Scale, Sparkles, Target, Trophy } from "lucide-react";
import type { ScoreEvent } from "@/features/leaderboard/types/leaderboard.types";
import { EmptyState } from "@/shared/components/States";
import { formatDate } from "@/shared/lib/format";

const EVENTS: Record<string, { label: string; icon: typeof Target }> = {
  EXACT_SCORE: { label: "Marcador exacto", icon: Target },
  WINNER_CORRECT: { label: "Ganador correcto", icon: Trophy },
  GOAL_DIFFERENCE_CORRECT: { label: "Diferencia correcta", icon: Scale },
  EARLY_BONUS: { label: "Bono anticipado", icon: Clock },
  STREAK_BONUS: { label: "Bono de racha", icon: Flame },
};

export function ScoreEventList({ events }: { events: ScoreEvent[] }) {
  if (events.length === 0) {
    return <EmptyState icon={Sparkles} title="Aún no tienes puntos" description="Aparecerán cuando finalicen los partidos que pronosticaste." />;
  }

  return (
    <ul className="space-y-2">
      {events.map((event) => {
        const { label, icon: Icon } = EVENTS[event.eventType] ?? { label: event.eventType, icon: Sparkles };
        return (
          <li key={event.id}>
            <Card className="flex-row items-center gap-3 px-4 py-3">
              <Icon className="size-5 shrink-0 text-accent" aria-hidden />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{label}</p>
                <p className="truncate text-xs text-muted">{event.description}</p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-sm font-bold text-success">+{event.points}</p>
                <p className="text-xs text-muted">{formatDate(event.createdAt)}</p>
              </div>
            </Card>
          </li>
        );
      })}
    </ul>
  );
}
