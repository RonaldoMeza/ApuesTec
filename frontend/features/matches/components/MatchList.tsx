import { CalendarX } from "lucide-react";
import { MatchCard } from "@/features/matches/components/MatchCard";
import type { MatchResponse } from "@/features/matches/types/match.types";
import { EmptyState } from "@/shared/components/States";

export function MatchList({ matches, emptyMessage = "No hay partidos disponibles" }: { matches: MatchResponse[]; emptyMessage?: string }) {
  if (matches.length === 0) return <EmptyState icon={CalendarX} title={emptyMessage} />;

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {matches.map((match) => (
        <MatchCard key={match.id} match={match} />
      ))}
    </div>
  );
}
