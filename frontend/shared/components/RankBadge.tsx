import { Medal } from "lucide-react";

const PODIUM: Record<number, string> = { 1: "text-yellow-400", 2: "text-slate-300", 3: "text-amber-600" };

export function RankBadge({ rank }: { rank: number }) {
  return (
    <span className={`inline-flex w-11 shrink-0 items-center gap-1 text-sm font-bold ${PODIUM[rank] ?? "text-muted"}`}>
      {PODIUM[rank] && <Medal className="size-4" aria-hidden />}
      {rank}
    </span>
  );
}
