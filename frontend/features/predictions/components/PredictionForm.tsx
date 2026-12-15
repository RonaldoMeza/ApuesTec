"use client";

import { useState, type FormEvent } from "react";
import { Alert, Button, Card, Skeleton, toast } from "@heroui/react";
import { CircleSlash, PartyPopper } from "lucide-react";
import { useAuth } from "@/features/auth/context/AuthContext";
import type { MatchResponse } from "@/features/matches/types/match.types";
import { PredictionStatus } from "@/features/predictions/components/PredictionStatus";
import { ScoreBreakdown } from "@/features/predictions/components/ScoreBreakdown";
import { predictionService } from "@/features/predictions/services/prediction.service";
import type { PredictionResponse } from "@/features/predictions/types/prediction.types";
import { LinkButton } from "@/shared/components/LinkButton";
import { ScoreStepper } from "@/shared/components/ScoreStepper";
import { ErrorState } from "@/shared/components/States";
import { useAsync } from "@/shared/hooks/useAsync";
import { errorMessage } from "@/shared/lib/errors";
import { ApiError } from "@/shared/services/api-client";

const LOCK_BEFORE_MS = 10 * 60 * 1000;

export function PredictionForm({ match }: { match: MatchResponse }) {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return (
      <Card className="items-center gap-3 p-6 text-center">
        <p className="text-muted">Inicia sesión para registrar tu predicción</p>
        <LinkButton href="/login">Iniciar sesión</LinkButton>
      </Card>
    );
  }

  return <MyPrediction match={match} />;
}

/** Sin prediccion previa el backend responde 404: eso no es un error. */
async function loadPrediction(matchId: string): Promise<{ prediction: PredictionResponse | null }> {
  try {
    return { prediction: await predictionService.getMyPrediction(matchId) };
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return { prediction: null };
    throw error;
  }
}

function MyPrediction({ match }: { match: MatchResponse }) {
  const state = useAsync(() => loadPrediction(match.id), match.id, "No pudimos cargar tu predicción.");

  if (state.loading) return <Skeleton className="h-52 rounded-3xl" />;
  if (!state.data) return <ErrorState message={state.error} onRetry={state.reload} />;

  return <Editor match={match} initial={state.data.prediction} />;
}

function Editor({ match, initial }: { match: MatchResponse; initial: PredictionResponse | null }) {
  const [prediction, setPrediction] = useState(initial);
  const [home, setHome] = useState(initial?.homeScorePredicted ?? 0);
  const [away, setAway] = useState(initial?.awayScorePredicted ?? 0);
  const [saving, setSaving] = useState(false);
  const [openedAt] = useState(() => Date.now());

  const finished = match.status === "FINISHED";
  const cancelled = match.status === "CANCELLED";
  const tooClose = openedAt > new Date(match.startsAt).getTime() - LOCK_BEFORE_MS;
  const canEdit = match.status === "SCHEDULED" && !tooClose;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const saved = await predictionService.upsertPrediction(match.id, {
        homeScorePredicted: home,
        awayScorePredicted: away,
      });
      setPrediction(saved);
      toast.success(prediction ? "Predicción actualizada" : "Predicción registrada", {
        description: `${match.homeTeam?.name ?? "Local"} ${home} - ${away} ${match.awayTeam?.name ?? "Visitante"}`,
      });
    } catch (err) {
      toast.danger(errorMessage(err, "No pudimos guardar tu predicción."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card className="gap-4 p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-semibold">{prediction ? "Tu predicción" : "Tu pronóstico"}</h2>
        {prediction && !finished && !cancelled && <PredictionStatus canEdit={canEdit} />}
      </div>

      {finished && prediction && (
        <div className={`flex flex-col items-center gap-3 rounded-2xl p-5 text-center ${prediction.points > 0 ? "bg-success/10" : "bg-surface-secondary"}`}>
          {prediction.points > 0 ? (
            <PartyPopper className="size-10 text-success" aria-hidden />
          ) : (
            <CircleSlash className="size-10 text-muted" aria-hidden />
          )}
          <p className="text-lg font-bold">
            {prediction.points > 0
              ? `${prediction.isExactScore ? "¡Marcador exacto!" : "¡Sumaste!"} +${prediction.points} puntos`
              : "Esta vez no acertaste"}
          </p>
          <p className="text-sm text-muted">
            Pronosticaste {prediction.homeScorePredicted} - {prediction.awayScorePredicted}
          </p>
          <ScoreBreakdown prediction={prediction} />
        </div>
      )}

      {!canEdit && !(finished && prediction) && (
        <Alert status={cancelled ? "danger" : "warning"}>
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>
              {cancelled
                ? "Partido cancelado: no otorga puntos."
                : finished
                  ? "El partido finalizó y no registraste predicción."
                  : "Las predicciones de este partido ya están cerradas."}
            </Alert.Title>
            {prediction && !finished && (
              <Alert.Description>
                Tu pronóstico: {prediction.homeScorePredicted} - {prediction.awayScorePredicted}
              </Alert.Description>
            )}
          </Alert.Content>
        </Alert>
      )}

      {canEdit && (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-end gap-3">
            <ScoreStepper label={match.homeTeam?.name ?? "Local"} value={home} onChange={setHome} isDisabled={saving} />
            <ScoreStepper label={match.awayTeam?.name ?? "Visitante"} value={away} onChange={setAway} isDisabled={saving} />
          </div>
          <Button type="submit" fullWidth isPending={saving}>
            {prediction ? "Actualizar predicción" : "Guardar predicción"}
          </Button>
          <p className="text-center text-xs text-muted">
            Se cierra 10 minutos antes del partido. Con más de 24 h de anticipación sumas +1.
          </p>
        </form>
      )}
    </Card>
  );
}
