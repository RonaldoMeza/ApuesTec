import { matchService } from "@/features/matches/services/match.service";
import { predictionService } from "@/features/predictions/services/prediction.service";
import type { PredictionWithMatch } from "@/features/predictions/types/prediction.types";

/** Predicciones del usuario junto con los datos de cada partido. */
export async function loadPredictionsWithMatches(): Promise<PredictionWithMatch[]> {
  const [predictions, matches] = await Promise.all([predictionService.listMyPredictions(), matchService.list()]);
  const byId = new Map(matches.map((match) => [match.id, match]));
  return predictions.map((prediction) => ({ ...prediction, match: byId.get(prediction.matchId) }));
}
