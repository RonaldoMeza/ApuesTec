import Link from "next/link";
import { Card } from "@heroui/react";
import { MatchStatusBadge } from "@/features/matches/components/MatchStatusBadge";
import { TeamCrest } from "@/features/matches/components/TeamCrest";
import type { MatchResponse } from "@/features/matches/types/match.types";
import { formatDate, formatTime } from "@/shared/lib/format";

export function MatchCard({ match }: { match: MatchResponse }) {
  const hasScore = match.status === "FINISHED" && match.homeScore != null && match.awayScore != null;

  return (
    <Link href={`/matches/${match.id}`} className="block rounded-3xl focus-visible:outline-2 focus-visible:outline-accent">
      <Card className="h-full gap-4 p-4 transition-colors hover:bg-surface-secondary">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-muted">
            {formatDate(match.startsAt)} · {formatTime(match.startsAt)}
          </span>
          <MatchStatusBadge status={match.status} />
        </div>
        <div className="flex items-center gap-2">
          <TeamCrest team={match.homeTeam} fallback="Local" />
          <span className={`shrink-0 px-2 text-center ${hasScore ? "text-2xl font-bold text-accent" : "text-sm text-muted"}`}>
            {hasScore ? `${match.homeScore} - ${match.awayScore}` : "vs"}
          </span>
          <TeamCrest team={match.awayTeam} fallback="Visitante" />
        </div>
      </Card>
    </Link>
  );
}
