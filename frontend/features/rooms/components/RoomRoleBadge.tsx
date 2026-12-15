import { Chip } from "@heroui/react";
import { Crown, ShieldCheck, User } from "lucide-react";

const ROLES = {
  OWNER: { label: "Dueño", color: "warning", icon: Crown },
  MODERATOR: { label: "Moderador", color: "accent", icon: ShieldCheck },
  MEMBER: { label: "Miembro", color: "default", icon: User },
} as const;

export function RoomRoleBadge({ role }: { role: string }) {
  const { label, color, icon: Icon } = ROLES[role as keyof typeof ROLES] ?? ROLES.MEMBER;
  return (
    <Chip size="sm" variant="soft" color={color} className="shrink-0 gap-1">
      <Icon className="size-3" aria-hidden />
      {label}
    </Chip>
  );
}
