"use client";

import { useState } from "react";
import { Button } from "@heroui/react";
import { Trophy } from "lucide-react";
import { useAuth } from "@/features/auth/context/AuthContext";
import { RankingList } from "@/features/leaderboard/components/RankingList";
import { leaderboardService } from "@/features/leaderboard/services/leaderboard.service";
import { AppLayout } from "@/shared/components/AppLayout";
import { PageContainer, PageHeader } from "@/shared/components/Page";
import { EmptyState, ErrorState, ListSkeleton } from "@/shared/components/States";
import { useAsync } from "@/shared/hooks/useAsync";

export default function LeaderboardPage() {
  const { user } = useAuth();
  const [limit, setLimit] = useState(50);
  const ranking = useAsync(() => leaderboardService.getGlobalLeaderboard(limit), String(limit), "No pudimos cargar el ranking.");
  const data = ranking.data;

  return (
    <AppLayout>
      <PageContainer narrow>
        <PageHeader title="Ranking global" description={data?.total ? `${data.total} participantes` : "Los mejores pronosticadores"} />
        {ranking.loading ? (
          <ListSkeleton count={8} />
        ) : !data ? (
          <ErrorState message={ranking.error} onRetry={ranking.reload} />
        ) : data.entries.length === 0 ? (
          <EmptyState icon={Trophy} title="Todavía no hay ranking" description="Aparecerá cuando finalicen los primeros partidos." />
        ) : (
          <>
            <RankingList rows={data.entries} currentUserId={user?.id} />
            {data.total > limit && (
              <Button variant="secondary" fullWidth className="mt-4" onPress={() => setLimit((v) => v + 50)}>
                Cargar más ({data.total - limit})
              </Button>
            )}
          </>
        )}
      </PageContainer>
    </AppLayout>
  );
}
