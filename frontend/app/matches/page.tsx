"use client";

import { useState } from "react";
import { Tabs } from "@heroui/react";
import { MatchList } from "@/features/matches/components/MatchList";
import { matchService } from "@/features/matches/services/match.service";
import { AppLayout } from "@/shared/components/AppLayout";
import { PageContainer, PageHeader } from "@/shared/components/Page";
import { CardGridSkeleton, ErrorState } from "@/shared/components/States";
import { useAsync } from "@/shared/hooks/useAsync";

type Tab = "upcoming" | "finished";

export default function MatchesPage() {
  const [tab, setTab] = useState<Tab>("upcoming");
  const matches = useAsync(tab === "upcoming" ? matchService.listUpcoming : matchService.listFinished, tab);

  return (
    <AppLayout>
      <PageContainer>
        <PageHeader title="Partidos" description="Haz tu predicción antes de que empiecen" />
        <Tabs selectedKey={tab} onSelectionChange={(key) => setTab(key as Tab)}>
          <Tabs.ListContainer className="mb-4 max-w-sm">
            <Tabs.List aria-label="Estado de los partidos">
              <Tabs.Tab id="upcoming">
                Próximos
                <Tabs.Indicator />
              </Tabs.Tab>
              <Tabs.Tab id="finished">
                Finalizados
                <Tabs.Indicator />
              </Tabs.Tab>
            </Tabs.List>
          </Tabs.ListContainer>
          <Tabs.Panel id={tab} className="p-0">
            {matches.loading ? (
              <CardGridSkeleton count={6} />
            ) : matches.error ? (
              <ErrorState message={matches.error} onRetry={matches.reload} />
            ) : (
              <MatchList
                matches={matches.data ?? []}
                emptyMessage={tab === "upcoming" ? "No hay partidos próximos" : "Todavía no hay partidos finalizados"}
              />
            )}
          </Tabs.Panel>
        </Tabs>
      </PageContainer>
    </AppLayout>
  );
}
