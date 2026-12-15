"use client";

import { useState } from "react";
import { Button, Card, Dropdown, Label } from "@heroui/react";
import { EllipsisVertical, ShieldCheck, ShieldOff, UserMinus, Users } from "lucide-react";
import { RoomRoleBadge } from "@/features/rooms/components/RoomRoleBadge";
import type { RoomMember } from "@/features/rooms/types/room.types";
import { ConfirmDialog } from "@/shared/components/ConfirmDialog";
import { EmptyState } from "@/shared/components/States";
import { UserAvatar } from "@/shared/components/UserAvatar";
import { formatDate } from "@/shared/lib/format";

interface RoomMemberListProps {
  members: RoomMember[];
  currentUserId: string;
  myRole: string;
  onRoleChange?: (userId: string, role: RoomMember["role"]) => Promise<void>;
  onRemoveMember?: (userId: string) => Promise<void>;
}

export function RoomMemberList({ members, currentUserId, myRole, onRoleChange, onRemoveMember }: RoomMemberListProps) {
  const [toRemove, setToRemove] = useState<RoomMember | null>(null);

  if (members.length === 0) return <EmptyState icon={Users} title="No hay miembros en esta sala" />;

  return (
    <>
      <ul className="space-y-2">
        {members.map((member) => {
          const isMe = member.userId === currentUserId;
          const canChangeRole = !!onRoleChange && myRole === "OWNER" && member.role !== "OWNER";
          const canRemove =
            !!onRemoveMember && !isMe && member.role !== "OWNER" && (myRole === "OWNER" || member.role === "MEMBER");
          const promote = member.role === "MEMBER";

          return (
            <li key={member.id}>
              <Card className="flex-row items-center gap-3 px-3 py-3 sm:px-4">
                <UserAvatar name={member.fullName} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">
                    {member.fullName}
                    {isMe && <span className="ml-1 font-normal text-accent">(tú)</span>}
                  </p>
                  <p className="text-xs text-muted">Desde {formatDate(member.joinedAt)}</p>
                </div>
                <RoomRoleBadge role={member.role} />
                {(canChangeRole || canRemove) && (
                  <Dropdown>
                    <Button isIconOnly size="sm" variant="ghost" aria-label={`Opciones de ${member.fullName}`}>
                      <EllipsisVertical className="size-4" />
                    </Button>
                    <Dropdown.Popover placement="bottom end">
                      <Dropdown.Menu
                        onAction={(key) => {
                          if (key === "remove") setToRemove(member);
                          else void onRoleChange?.(member.userId, promote ? "MODERATOR" : "MEMBER");
                        }}
                      >
                        {canChangeRole && (
                          <Dropdown.Item id="role" textValue={promote ? "Hacer moderador" : "Quitar moderador"}>
                            {promote ? <ShieldCheck className="size-4" /> : <ShieldOff className="size-4" />}
                            <Label>{promote ? "Hacer moderador" : "Quitar moderador"}</Label>
                          </Dropdown.Item>
                        )}
                        {canRemove && (
                          <Dropdown.Item id="remove" textValue="Expulsar" variant="danger">
                            <UserMinus className="size-4 text-danger" />
                            <Label>Expulsar</Label>
                          </Dropdown.Item>
                        )}
                      </Dropdown.Menu>
                    </Dropdown.Popover>
                  </Dropdown>
                )}
              </Card>
            </li>
          );
        })}
      </ul>

      <ConfirmDialog
        isOpen={!!toRemove}
        onClose={() => setToRemove(null)}
        title={`¿Expulsar a ${toRemove?.fullName ?? ""}?`}
        description="Dejará de ver la sala. Podrá volver con una nueva invitación."
        confirmLabel="Expulsar"
        onConfirm={async () => {
          if (toRemove) await onRemoveMember?.(toRemove.userId);
        }}
      />
    </>
  );
}
