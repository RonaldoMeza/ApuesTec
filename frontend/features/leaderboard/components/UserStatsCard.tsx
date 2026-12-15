import { Flame, FileText, Medal, Scale, Sparkles, Star, Target, Trophy } from "lucide-react";
import type { UserStats } from "@/features/leaderboard/types/leaderboard.types";
import { StatTile } from "@/shared/components/StatTile";

export function UserStatsCard({ stats }: { stats: UserStats }) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <StatTile label="Puntos totales" value={stats.totalPoints} icon={Star} />
      <StatTile label="Ranking global" value={stats.globalRank ? `#${stats.globalRank}` : "-"} icon={Medal} />
      <StatTile label="Predicciones" value={stats.predictionsCount} icon={FileText} />
      <StatTile label="Marcadores exactos" value={stats.exactScoresCount} icon={Target} />
      <StatTile label="Ganador correcto" value={stats.winnerCorrectCount} icon={Trophy} />
      <StatTile label="Diferencia de goles" value={stats.goalDifferenceCorrectCount} icon={Scale} />
      <StatTile label="Racha actual" value={stats.currentStreak} icon={Flame} />
      <StatTile label="Mejor racha" value={stats.bestStreak} icon={Sparkles} />
    </div>
  );
}
