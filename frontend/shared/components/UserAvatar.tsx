import { Avatar } from "@heroui/react";
import { initials } from "@/shared/lib/format";

export function UserAvatar({ name, src, size = "sm" }: { name: string; src?: string | null; size?: "sm" | "md" | "lg" }) {
  return (
    <Avatar size={size} className="shrink-0">
      {src && <Avatar.Image src={src} alt="" referrerPolicy="no-referrer" />}
      <Avatar.Fallback>{initials(name)}</Avatar.Fallback>
    </Avatar>
  );
}
