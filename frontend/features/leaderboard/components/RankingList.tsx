import { Card } from "@heroui/react";
import { RankBadge } from "@/shared/components/RankBadge";
import { UserAvatar } from "@/shared/components/UserAvatar";
import { plural } from "@/shared/lib/format";

export interface RankingRow {
  rank: number;
  userId: string;
  fullName: string;
  totalPoints: number;
  predictionsCount: number;
  exactScores: number;
  badge?: React.ReactNode;
}

/** Ranking en filas: se lee igual de bien en el movil que en escritorio. */
export function RankingList({ rows, currentUserId }: { rows: RankingRow[]; currentUserId?: string }) {
  return (
    <ol className="space-y-2">
      {rows.map((row) => {
        const isMe = row.userId === currentUserId;
        return (
          <li key={row.userId}>
            <Card className={`flex-row items-center gap-3 px-3 py-3 sm:px-4 ${isMe ? "ring-2 ring-accent/60" : ""}`}>
              <RankBadge rank={row.rank} />
              <UserAvatar name={row.fullName} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">
                  {row.fullName}
                  {isMe && <span className="ml-1 font-normal text-accent">(tú)</span>}
                </p>
                <p className="truncate text-xs text-muted">
                  {plural(row.predictionsCount, "predicción", "predicciones")} · {plural(row.exactScores, "exacto")}
                </p>
              </div>
              {row.badge && <div className="hidden sm:block">{row.badge}</div>}
              <p className="shrink-0 text-right">
                <span className="text-lg font-bold">{row.totalPoints}</span>
                <span className="ml-1 text-xs text-muted">pts</span>
              </p>
            </Card>
          </li>
        );
      })}
    </ol>
  );
}
