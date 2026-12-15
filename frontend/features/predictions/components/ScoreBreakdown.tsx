import { Chip } from "@heroui/react";
import { Clock, Flame, Scale, Target, Trophy } from "lucide-react";
import type { PredictionResponse } from "@/features/predictions/types/prediction.types";

/** Insignias que explican de donde sale cada punto. */
export function ScoreBreakdown({ prediction }: { prediction: PredictionResponse }) {
  const items = [
    { show: prediction.isExactScore, label: "Exacto", points: 5, icon: Target },
    { show: prediction.isWinnerCorrect, label: "Ganador", points: 3, icon: Trophy },
    { show: prediction.isGoalDifferenceCorrect, label: "Diferencia", points: 2, icon: Scale },
    { show: prediction.earlyBonusPoints > 0, label: "Anticipado", points: prediction.earlyBonusPoints, icon: Clock },
    { show: prediction.streakBonusPoints > 0, label: "Racha", points: prediction.streakBonusPoints, icon: Flame },
  ].filter((item) => item.show);

  if (items.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map(({ label, points, icon: Icon }) => (
        <Chip key={label} size="sm" variant="soft" color="accent" className="gap-1">
          <Icon className="size-3" aria-hidden />
          {label} +{points}
        </Chip>
      ))}
    </div>
  );
}
