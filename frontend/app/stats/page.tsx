"use client";

import { ProtectedRoute } from "@/features/auth/components/ProtectedRoute";
import { ScoreEventList } from "@/features/leaderboard/components/ScoreEventList";
import { UserStatsCard } from "@/features/leaderboard/components/UserStatsCard";
import { leaderboardService } from "@/features/leaderboard/services/leaderboard.service";
import { AppLayout } from "@/shared/components/AppLayout";
import { PageContainer, PageHeader } from "@/shared/components/Page";
import { CardGridSkeleton, ErrorState } from "@/shared/components/States";
import { useAsync } from "@/shared/hooks/useAsync";

export default function StatsPage() {
  return (
    <ProtectedRoute>
      <StatsContent />
    </ProtectedRoute>
  );
}

const loadStats = () => Promise.all([leaderboardService.getMyStats(), leaderboardService.getMyScoreEvents()]);

function StatsContent() {
  const state = useAsync(loadStats);

  return (
    <AppLayout>
      <PageContainer>
        <PageHeader title="Mis estadísticas" description="Tu rendimiento en ApuesTec" />
        {state.loading ? (
          <CardGridSkeleton count={6} />
        ) : !state.data ? (
          <ErrorState message={state.error} onRetry={state.reload} />
        ) : (
          <>
            <UserStatsCard stats={state.data[0]} />
            <h2 className="mt-8 mb-3 text-lg font-semibold">Historial de puntos</h2>
            <ScoreEventList events={state.data[1]} />
          </>
        )}
      </PageContainer>
    </AppLayout>
  );
}
