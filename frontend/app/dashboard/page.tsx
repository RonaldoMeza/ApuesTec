"use client";

import Link from "next/link";
import { Card, Chip } from "@heroui/react";
import { CalendarX, FileText, Medal, Shield, Star, Target, Trophy, Users } from "lucide-react";
import { ProtectedRoute } from "@/features/auth/components/ProtectedRoute";
import { useAuth } from "@/features/auth/context/AuthContext";
import { RankingList } from "@/features/leaderboard/components/RankingList";
import { ScoreEventList } from "@/features/leaderboard/components/ScoreEventList";
import { leaderboardService } from "@/features/leaderboard/services/leaderboard.service";
import { MatchCard } from "@/features/matches/components/MatchCard";
import { matchService } from "@/features/matches/services/match.service";
import { PredictionCard } from "@/features/predictions/components/PredictionCard";
import { loadPredictionsWithMatches } from "@/features/predictions/services/prediction.queries";
import { RoomCard } from "@/features/rooms/components/RoomCard";
import { roomService } from "@/features/rooms/services/room.service";
import { AppLayout } from "@/shared/components/AppLayout";
import { LinkButton } from "@/shared/components/LinkButton";
import { PageContainer, PageHeader } from "@/shared/components/Page";
import { StatTile } from "@/shared/components/StatTile";
import { EmptyState, ErrorState, ListSkeleton } from "@/shared/components/States";
import { useAsync } from "@/shared/hooks/useAsync";

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  );
}

const loadRanking = () => leaderboardService.getGlobalLeaderboard(5);

function DashboardContent() {
  const { user } = useAuth();
  const upcoming = useAsync(matchService.listUpcoming);
  const predictions = useAsync(loadPredictionsWithMatches);
  const stats = useAsync(leaderboardService.getMyStats);
  const events = useAsync(leaderboardService.getMyScoreEvents);
  const ranking = useAsync(loadRanking);
  const rooms = useAsync(roomService.listMyRooms);

  if (!user) return null;
  const isAdmin = user.roles.some((r) => r === "ADMIN" || r === "SUPER_ADMIN");

  return (
    <AppLayout>
      <PageContainer>
        <PageHeader
          title={`Hola, ${user.fullName.split(" ")[0]}`}
          description="Este es tu avance"
          actions={
            isAdmin ? (
              <LinkButton href="/admin" variant="secondary">
                <Shield className="size-4" />
                Administración
              </LinkButton>
            ) : undefined
          }
        />

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatTile label="Puntos" value={stats.data?.totalPoints ?? "-"} icon={Star} />
          <StatTile label="Ranking" value={stats.data?.globalRank ? `#${stats.data.globalRank}` : "-"} icon={Medal} />
          <StatTile label="Predicciones" value={stats.data?.predictionsCount ?? "-"} icon={FileText} />
          <StatTile label="Exactos" value={stats.data?.exactScoresCount ?? "-"} icon={Target} />
        </div>
        {!!stats.data?.currentStreak && (
          <Chip variant="soft" color="warning" className="mt-3">
            Racha activa: {stats.data.currentStreak} aciertos seguidos
          </Chip>
        )}

        <Section title="Próximos partidos" href="/matches">
          <Loadable state={upcoming}>
            {(matches) =>
              matches.length === 0 ? (
                <EmptyState icon={CalendarX} title="No hay partidos próximos" />
              ) : (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {matches.slice(0, 3).map((match) => (
                    <MatchCard key={match.id} match={match} />
                  ))}
                </div>
              )
            }
          </Loadable>
        </Section>

        <Section title="Predicciones recientes" href="/predictions">
          <Loadable state={predictions}>
            {(items) =>
              items.length === 0 ? (
                <EmptyState icon={FileText} title="Aún no tienes predicciones" action={<LinkButton href="/matches">Ver partidos</LinkButton>} />
              ) : (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {items.slice(0, 3).map((prediction) => (
                    <PredictionCard key={prediction.id} prediction={prediction} />
                  ))}
                </div>
              )
            }
          </Loadable>
        </Section>

        <div className="grid gap-x-6 lg:grid-cols-2">
          <Section title="Ranking global" href="/leaderboard">
            <Loadable state={ranking}>
              {(data) =>
                data.entries.length === 0 ? (
                  <EmptyState icon={Trophy} title="Todavía no hay ranking" />
                ) : (
                  <RankingList rows={data.entries} currentUserId={user.id} />
                )
              }
            </Loadable>
          </Section>
          <Section title="Últimos puntos" href="/stats">
            <Loadable state={events}>{(items) => <ScoreEventList events={items.slice(0, 5)} />}</Loadable>
          </Section>
        </div>

        <Section title="Mis salas" href="/rooms">
          <Loadable state={rooms}>
            {(data) =>
              data.rooms.length === 0 ? (
                <EmptyState
                  icon={Users}
                  title="No perteneces a ninguna sala"
                  action={
                    <>
                      <LinkButton href="/rooms/create">Crear sala</LinkButton>
                      <LinkButton href="/rooms" variant="secondary">
                        Unirme a una
                      </LinkButton>
                    </>
                  }
                />
              ) : (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {data.rooms.slice(0, 3).map((room) => (
                    <RoomCard key={room.id} room={room} />
                  ))}
                </div>
              )
            }
          </Loadable>
        </Section>
      </PageContainer>
    </AppLayout>
  );
}

function Section({ title, href, children }: { title: string; href: string; children: React.ReactNode }) {
  return (
    <section className="mt-8">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">{title}</h2>
        <Link href={href} className="text-sm text-accent hover:underline">
          Ver todo
        </Link>
      </div>
      {children}
    </section>
  );
}

function Loadable<T>({
  state,
  children,
}: {
  state: { data: T | null; loading: boolean; error: string; reload: () => void };
  children: (data: T) => React.ReactNode;
}) {
  if (state.loading) return <ListSkeleton count={3} />;
  if (state.data === null) {
    return (
      <Card className="p-0">
        <ErrorState message={state.error} onRetry={state.reload} />
      </Card>
    );
  }
  return <>{children(state.data)}</>;
}
