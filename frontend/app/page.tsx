"use client";

import { Card } from "@heroui/react";
import { BarChart3, Clock, Flame, Scale, Star, Target, Trophy, Users } from "lucide-react";
import { useAuth } from "@/features/auth/context/AuthContext";
import { RankingList } from "@/features/leaderboard/components/RankingList";
import { leaderboardService } from "@/features/leaderboard/services/leaderboard.service";
import { MatchCard } from "@/features/matches/components/MatchCard";
import { matchService } from "@/features/matches/services/match.service";
import { AppLayout } from "@/shared/components/AppLayout";
import { LinkButton } from "@/shared/components/LinkButton";
import { PageContainer } from "@/shared/components/Page";
import { useAsync } from "@/shared/hooks/useAsync";

const STEPS = [
  { icon: Target, title: "Predice marcadores", text: "Anticipa el resultado de cada partido." },
  { icon: Star, title: "Gana puntos", text: "Cada acierto suma a tu puntaje." },
  { icon: Users, title: "Compite en salas", text: "Crea una sala e invita con un código." },
  { icon: BarChart3, title: "Sube en el ranking", text: "Compara tu avance con los demás." },
];

const RULES = [
  { icon: Target, label: "Marcador exacto", points: 5, text: "Aciertas el resultado exacto" },
  { icon: Trophy, label: "Ganador o empate", points: 3, text: "Aciertas quién gana o si empatan" },
  { icon: Scale, label: "Diferencia de goles", points: 2, text: "Aciertas la diferencia" },
  { icon: Clock, label: "Anticipación", points: 1, text: "Pronosticas con más de 24 horas" },
  { icon: Flame, label: "Racha", points: 2, text: "Por cada 3 aciertos seguidos" },
];

const loadRanking = () => leaderboardService.getGlobalLeaderboard(5);

export default function HomePage() {
  const { isAuthenticated } = useAuth();
  const matches = useAsync(matchService.listUpcoming);
  const ranking = useAsync(loadRanking);

  return (
    <AppLayout>
      <section className="border-b border-border bg-gradient-to-b from-accent/10 to-transparent">
        <div className="mx-auto max-w-3xl px-4 py-14 text-center sm:py-24">
          <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
            Pronostica, suma puntos y <span className="text-accent">compite en tu aula</span>
          </h1>
          <p className="mt-4 text-muted sm:text-lg">
            Plataforma educativa de predicciones deportivas. Sin dinero: solo puntos, rachas y ranking.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <LinkButton href={isAuthenticated ? "/dashboard" : "/register"} size="lg">
              {isAuthenticated ? "Ir a mi panel" : "Participar ahora"}
            </LinkButton>
            <LinkButton href="/matches" size="lg" variant="secondary">
              Ver partidos
            </LinkButton>
          </div>
        </div>
      </section>

      <PageContainer>
        <h2 className="mb-4 text-xl font-bold">Cómo funciona</h2>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {STEPS.map(({ icon: Icon, title, text }) => (
            <Card key={title} className="gap-2 p-4">
              <Icon className="size-6 text-accent" aria-hidden />
              <h3 className="font-semibold">{title}</h3>
              <p className="text-sm text-muted">{text}</p>
            </Card>
          ))}
        </div>

        <h2 className="mt-10 mb-4 text-xl font-bold">Sistema de puntuación</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {RULES.map(({ icon: Icon, label, points, text }) => (
            <Card key={label} className="flex-row items-center gap-3 p-4">
              <Icon className="size-5 shrink-0 text-accent" aria-hidden />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{label}</p>
                <p className="text-xs text-muted">{text}</p>
              </div>
              <span className="text-xl font-bold text-accent">+{points}</span>
            </Card>
          ))}
        </div>

        {!!matches.data?.length && (
          <>
            <h2 className="mt-10 mb-4 text-xl font-bold">Próximos partidos</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {matches.data.slice(0, 3).map((match) => (
                <MatchCard key={match.id} match={match} />
              ))}
            </div>
          </>
        )}

        {!!ranking.data?.entries.length && (
          <div className="mx-auto max-w-2xl">
            <h2 className="mt-10 mb-4 text-xl font-bold">Los que van liderando</h2>
            <RankingList rows={ranking.data.entries} />
          </div>
        )}

        <p className="mt-12 border-t border-border pt-6 text-center text-xs text-muted">
          ApuesTec es una plataforma educativa: no usa dinero real, no hay apuestas monetarias ni cuotas, y no se integra con casas de apuestas.
        </p>
      </PageContainer>
    </AppLayout>
  );
}
