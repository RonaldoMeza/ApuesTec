import Link from "next/link";
import { Card, Chip } from "@heroui/react";
import { ChevronRight, Globe, Lock, Users } from "lucide-react";
import { RoomRoleBadge } from "@/features/rooms/components/RoomRoleBadge";
import type { Room } from "@/features/rooms/types/room.types";
import { plural } from "@/shared/lib/format";

export function RoomCard({ room }: { room: Room }) {
  const Visibility = room.visibility === "PUBLIC" ? Globe : Lock;

  return (
    <Link href={`/rooms/${room.id}`} className="block rounded-3xl focus-visible:outline-2 focus-visible:outline-accent">
      <Card className="h-full gap-2 p-4 transition-colors hover:bg-surface-secondary">
        <div className="flex items-center justify-between gap-2">
          <Visibility className="size-4 text-muted" aria-label={room.visibility === "PUBLIC" ? "Pública" : "Privada"} />
          <div className="flex gap-1.5">
            {room.status === "CLOSED" && (
              <Chip size="sm" variant="soft" color="danger">
                Cerrada
              </Chip>
            )}
            <RoomRoleBadge role={room.myRole} />
          </div>
        </div>
        <h3 className="truncate font-semibold">{room.name}</h3>
        <p className="line-clamp-2 text-sm text-muted">{room.description || "Sin descripción"}</p>
        <div className="mt-auto flex items-center justify-between pt-2 text-xs text-muted">
          <span className="inline-flex items-center gap-1">
            <Users className="size-3.5" aria-hidden />
            {plural(room.memberCount, "miembro")}
          </span>
          <ChevronRight className="size-4" aria-hidden />
        </div>
      </Card>
    </Link>
  );
}
