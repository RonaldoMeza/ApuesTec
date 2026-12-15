"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button, Card, Chip, Skeleton, Tabs, toast } from "@heroui/react";
import { Globe, Lock, LogOut, Trophy, Users } from "lucide-react";
import { ProtectedRoute } from "@/features/auth/components/ProtectedRoute";
import { useAuth } from "@/features/auth/context/AuthContext";
import { RankingList } from "@/features/leaderboard/components/RankingList";
import { RoomForm } from "@/features/rooms/components/RoomForm";
import { RoomInviteBox } from "@/features/rooms/components/RoomInviteBox";
import { RoomMemberList } from "@/features/rooms/components/RoomMemberList";
import { RoomRoleBadge } from "@/features/rooms/components/RoomRoleBadge";
import { roomService } from "@/features/rooms/services/room.service";
import type { RoomMember, UpdateRoomRequest } from "@/features/rooms/types/room.types";
import { AppLayout } from "@/shared/components/AppLayout";
import { ConfirmDialog } from "@/shared/components/ConfirmDialog";
import { PageContainer, PageHeader } from "@/shared/components/Page";
import { EmptyState, ErrorState } from "@/shared/components/States";
import { useAsync } from "@/shared/hooks/useAsync";
import { errorMessage } from "@/shared/lib/errors";
import { plural } from "@/shared/lib/format";

export default function RoomDetailPage() {
  return (
    <ProtectedRoute>
      <RoomDetailContent />
    </ProtectedRoute>
  );
}

function RoomDetailContent() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const [confirming, setConfirming] = useState<"leave" | "close" | null>(null);
  const state = useAsync(
    () => Promise.all([roomService.getById(id), roomService.getMembers(id), roomService.getLeaderboard(id)]),
    id,
    "No pudimos cargar la sala.",
  );

  /** Ejecuta una accion sobre la sala, avisa el resultado y recarga. */
  async function run(action: () => Promise<unknown>, success: string) {
    try {
      await action();
      toast.success(success);
      state.reload();
    } catch (err) {
      toast.danger(errorMessage(err));
    }
  }

  async function handleLeave() {
    try {
      await roomService.leave(id);
      toast.success("Saliste de la sala");
      router.push("/rooms");
    } catch (err) {
      toast.danger(errorMessage(err));
    }
  }

  const back = { href: "/rooms", label: "Mis salas" };

  if (state.loading || !state.data) {
    return (
      <AppLayout>
        <PageContainer narrow>
          <PageHeader title="Sala" back={back} />
          {state.loading ? <Skeleton className="h-64 rounded-3xl" /> : <ErrorState message={state.error} onRetry={state.reload} />}
        </PageContainer>
      </AppLayout>
    );
  }

  const [room, { members }, { entries }] = state.data;
  const isOwner = room.myRole === "OWNER";
  const isClosed = room.status === "CLOSED";
  const canInvite = (isOwner || room.myRole === "MODERATOR") && !isClosed;
  const Visibility = room.visibility === "PUBLIC" ? Globe : Lock;

  return (
    <AppLayout>
      <PageContainer narrow>
        <PageHeader title={room.name} description={room.description} back={back} />

        <div className="mb-5 flex flex-wrap items-center gap-2">
          {isClosed && (
            <Chip variant="soft" color="danger">
              Cerrada
            </Chip>
          )}
          <Chip variant="soft" className="gap-1">
            <Visibility className="size-3" aria-hidden />
            {room.visibility === "PUBLIC" ? "Pública" : "Privada"}
          </Chip>
          <Chip variant="soft" className="gap-1">
            <Users className="size-3" aria-hidden />
            {plural(room.memberCount, "miembro")}
          </Chip>
          <RoomRoleBadge role={room.myRole} />
          {!isOwner && (
            <Button size="sm" variant="danger-soft" className="ml-auto" onPress={() => setConfirming("leave")}>
              <LogOut className="size-4" />
              Salir
            </Button>
          )}
        </div>

        <Tabs>
          <Tabs.ListContainer className="mb-4 [&_[role=tab]]:px-2">
            <Tabs.List aria-label="Secciones de la sala">
              <Tabs.Tab id="ranking">
                Ranking
                <Tabs.Indicator />
              </Tabs.Tab>
              <Tabs.Tab id="members">
                Miembros
                <Tabs.Indicator />
              </Tabs.Tab>
              {canInvite && (
                <Tabs.Tab id="invite">
                  Invitar
                  <Tabs.Indicator />
                </Tabs.Tab>
              )}
              {isOwner && (
                <Tabs.Tab id="settings">
                  Ajustes
                  <Tabs.Indicator />
                </Tabs.Tab>
              )}
            </Tabs.List>
          </Tabs.ListContainer>

          <Tabs.Panel id="ranking" className="p-0">
            {entries.length === 0 ? (
              <EmptyState icon={Trophy} title="Todavía no hay ranking en esta sala" />
            ) : (
              <>
                <p className="mb-3 text-xs text-muted">Ordenado por el puntaje global acumulado de cada miembro.</p>
                <RankingList
                  currentUserId={user?.id}
                  rows={entries.map((entry) => ({
                    ...entry,
                    exactScores: entry.exactScoresCount,
                    badge: <RoomRoleBadge role={entry.roomRole} />,
                  }))}
                />
              </>
            )}
          </Tabs.Panel>

          <Tabs.Panel id="members" className="p-0">
            <RoomMemberList
              members={members}
              currentUserId={user?.id ?? ""}
              myRole={room.myRole}
              onRoleChange={
                isOwner && !isClosed
                  ? (userId: string, role: RoomMember["role"]) => run(() => roomService.changeRole(id, userId, role), "Rol actualizado")
                  : undefined
              }
              onRemoveMember={
                canInvite ? (userId: string) => run(() => roomService.removeMember(id, userId), "Miembro expulsado") : undefined
              }
            />
          </Tabs.Panel>

          {canInvite && (
            <Tabs.Panel id="invite" className="p-0">
              <RoomInviteBox roomId={id} />
            </Tabs.Panel>
          )}

          {isOwner && (
            <Tabs.Panel id="settings" className="space-y-4 p-0">
              <Card className="p-5">
                <RoomForm
                  key={room.updatedAt}
                  initialData={room}
                  disabled={isClosed}
                  onSubmit={async (data: UpdateRoomRequest) => {
                    await roomService.update(id, data);
                    toast.success("Sala actualizada");
                    state.reload();
                  }}
                />
              </Card>
              <Card className="gap-3 p-5">
                <h2 className="font-semibold text-danger">{isClosed ? "Sala cerrada" : "Cerrar sala"}</h2>
                <p className="text-sm text-muted">Una sala cerrada ya no admite cambios ni nuevos miembros. No se puede reabrir.</p>
                {!isClosed && (
                  <Button variant="danger-soft" className="self-start" onPress={() => setConfirming("close")}>
                    Cerrar sala
                  </Button>
                )}
              </Card>
            </Tabs.Panel>
          )}
        </Tabs>

        <ConfirmDialog
          isOpen={confirming === "leave"}
          onClose={() => setConfirming(null)}
          title="¿Salir de la sala?"
          description="Para volver necesitarás una nueva invitación."
          confirmLabel="Salir"
          onConfirm={handleLeave}
        />
        <ConfirmDialog
          isOpen={confirming === "close"}
          onClose={() => setConfirming(null)}
          title="¿Cerrar esta sala?"
          description="Esta acción no se puede deshacer."
          confirmLabel="Cerrar sala"
          onConfirm={() => run(() => roomService.close(id), "Sala cerrada")}
        />
      </PageContainer>
    </AppLayout>
  );
}
