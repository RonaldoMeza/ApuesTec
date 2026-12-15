"use client";

import { useParams } from "next/navigation";
import { Card, Skeleton } from "@heroui/react";
import { MatchStatusBadge } from "@/features/matches/components/MatchStatusBadge";
import { TeamCrest } from "@/features/matches/components/TeamCrest";
import { matchService } from "@/features/matches/services/match.service";
import { PredictionForm } from "@/features/predictions/components/PredictionForm";
import { AppLayout } from "@/shared/components/AppLayout";
import { PageContainer, PageHeader } from "@/shared/components/Page";
import { ErrorState } from "@/shared/components/States";
import { useAsync } from "@/shared/hooks/useAsync";
import { formatDate, formatTime } from "@/shared/lib/format";

export default function MatchDetailPage() {
  const { id } = useParams<{ id: string }>();
  const match = useAsync(() => matchService.getByID(id), id, "Partido no encontrado.");
  const data = match.data;
  const hasScore = data?.status === "FINISHED" && data.homeScore != null && data.awayScore != null;

  return (
    <AppLayout>
      <PageContainer narrow>
        <PageHeader title="Partido" back={{ href: "/matches", label: "Volver a partidos" }} />
        {match.loading ? (
          <Skeleton className="h-56 rounded-3xl" />
        ) : !data ? (
          <ErrorState message={match.error} onRetry={match.reload} />
        ) : (
          <>
            <Card className="mb-4 gap-5 p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-block text-sm text-muted first-letter:uppercase">
                  {formatDate(data.startsAt, { weekday: "long", day: "numeric", month: "long" })}
                </span>
                <MatchStatusBadge status={data.status} />
              </div>
              <div className="flex items-center gap-2">
                <TeamCrest team={data.homeTeam} fallback="Local" size="lg" />
                <div className="shrink-0 px-2 text-center">
                  {hasScore ? (
                    <span className="text-4xl font-bold text-accent">
                      {data.homeScore} - {data.awayScore}
                    </span>
                  ) : (
                    <span className="text-lg font-semibold">{formatTime(data.startsAt)}</span>
                  )}
                </div>
                <TeamCrest team={data.awayTeam} fallback="Visitante" size="lg" />
              </div>
            </Card>
            <PredictionForm match={data} />
          </>
        )}
      </PageContainer>
    </AppLayout>
  );
}
