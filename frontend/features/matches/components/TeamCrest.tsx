import { Avatar } from "@heroui/react";
import type { TeamInfo } from "@/features/matches/types/match.types";

export function TeamCrest({ team, fallback, size = "md" }: { team?: TeamInfo | null; fallback: string; size?: "sm" | "md" | "lg" }) {
  const name = team?.name || fallback;
  return (
    <div className="flex min-w-0 flex-1 flex-col items-center gap-1.5 text-center">
      <Avatar size={size}>
        {team?.flagUrl && <Avatar.Image src={team.flagUrl} alt="" />}
        <Avatar.Fallback className="text-xs font-semibold">{team?.code?.slice(0, 3) || name.charAt(0)}</Avatar.Fallback>
      </Avatar>
      <span className="max-w-full truncate text-sm font-semibold">{name}</span>
    </div>
  );
}
