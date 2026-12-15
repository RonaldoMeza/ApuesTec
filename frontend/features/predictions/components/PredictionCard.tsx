import Link from "next/link";
import { Card, Chip } from "@heroui/react";
import { PredictionStatus } from "@/features/predictions/components/PredictionStatus";
import { ScoreBreakdown } from "@/features/predictions/components/ScoreBreakdown";
import type { PredictionWithMatch } from "@/features/predictions/types/prediction.types";
import { formatDate } from "@/shared/lib/format";

export function PredictionCard({ prediction }: { prediction: PredictionWithMatch }) {
  const match = prediction.match;
  const finished = match?.status === "FINISHED";
  const cancelled = match?.status === "CANCELLED";

  return (
    <Link href={`/matches/${prediction.matchId}`} className="block rounded-3xl focus-visible:outline-2 focus-visible:outline-accent">
      <Card className="h-full gap-3 p-4 transition-colors hover:bg-surface-secondary">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-muted">{match ? formatDate(match.startsAt) : "Partido"}</span>
          {finished ? (
            <Chip size="sm" variant="soft" color={prediction.points > 0 ? "success" : "default"}>
              {prediction.points > 0 ? `+${prediction.points} puntos` : "Sin aciertos"}
            </Chip>
          ) : cancelled ? (
            <Chip size="sm" variant="soft" color="danger">
              Cancelado
            </Chip>
          ) : (
            <PredictionStatus canEdit={prediction.canEdit} />
          )}
        </div>

        <div className="flex items-center gap-2">
          <span className="min-w-0 flex-1 truncate text-right text-sm font-semibold">{match?.homeTeam?.name || "Local"}</span>
          <span className="shrink-0 rounded-xl bg-surface-secondary px-3 py-1 text-xl font-bold">
            {prediction.homeScorePredicted} - {prediction.awayScorePredicted}
          </span>
          <span className="min-w-0 flex-1 truncate text-sm font-semibold">{match?.awayTeam?.name || "Visitante"}</span>
        </div>

        {finished && match?.homeScore != null && match.awayScore != null && (
          <p className="text-center text-xs text-muted">
            Resultado: {match.homeScore} - {match.awayScore}
          </p>
        )}
        {finished && <ScoreBreakdown prediction={prediction} />}
      </Card>
    </Link>
  );
}
