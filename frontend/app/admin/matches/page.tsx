"use client";

import { useState } from "react";
import { Button, Card, toast } from "@heroui/react";
import { CalendarX, Lock, RefreshCw, Trophy, X } from "lucide-react";
import { MatchForm } from "@/features/admin/components/MatchForm";
import { MatchResultForm } from "@/features/admin/components/MatchResultForm";
import { AdminRoute } from "@/features/auth/components/AdminRoute";
import { MatchStatusBadge } from "@/features/matches/components/MatchStatusBadge";
import { matchService } from "@/features/matches/services/match.service";
import type { MatchResponse } from "@/features/matches/types/match.types";
import { AppLayout } from "@/shared/components/AppLayout";
import { ConfirmDialog } from "@/shared/components/ConfirmDialog";
import { FormModal } from "@/shared/components/FormModal";
import { PageContainer, PageHeader } from "@/shared/components/Page";
import { EmptyState, ErrorState, ListSkeleton } from "@/shared/components/States";
import { useAsync } from "@/shared/hooks/useAsync";
import { errorMessage } from "@/shared/lib/errors";
import { formatDateTime } from "@/shared/lib/format";

export default function AdminMatchesPage() {
  return (
    <AdminRoute>
      <AdminMatchesContent />
    </AdminRoute>
  );
}

function AdminMatchesContent() {
  const matches = useAsync(matchService.list);
  const [resultFor, setResultFor] = useState<MatchResponse | null>(null);
  const [cancelling, setCancelling] = useState<MatchResponse | null>(null);

  async function run(action: () => Promise<unknown>, success: string) {
    try {
      await action();
      toast.success(success);
      matches.reload();
    } catch (err) {
      toast.danger(errorMessage(err));
    }
  }

  return (
    <AppLayout>
      <PageContainer>
        <PageHeader title="Partidos" back={{ href: "/admin", label: "Administración" }} />
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="h-fit gap-4 p-5">
            <h2 className="font-semibold">Nuevo partido</h2>
            <MatchForm onSuccess={matches.reload} />
          </Card>

          <div>
            {matches.loading ? (
              <ListSkeleton />
            ) : !matches.data ? (
              <ErrorState message={matches.error} onRetry={matches.reload} />
            ) : matches.data.length === 0 ? (
              <EmptyState icon={CalendarX} title="No hay partidos registrados" />
            ) : (
              <ul className="space-y-3">
                {matches.data.map((match) => {
                  const open = match.status === "SCHEDULED" || match.status === "LOCKED";
                  return (
                    <li key={match.id}>
                      <Card className="gap-3 p-4">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs text-muted">{formatDateTime(match.startsAt)}</span>
                          <MatchStatusBadge status={match.status} />
                        </div>
                        <p className="font-semibold">
                          {match.homeTeam?.name ?? "?"}{" "}
                          <span className="text-accent">
                            {match.status === "FINISHED" ? `${match.homeScore} - ${match.awayScore}` : "vs"}
                          </span>{" "}
                          {match.awayTeam?.name ?? "?"}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {open && (
                            <Button size="sm" onPress={() => setResultFor(match)}>
                              <Trophy className="size-4" />
                              Resultado
                            </Button>
                          )}
                          {match.status === "SCHEDULED" && (
                            <Button size="sm" variant="secondary" onPress={() => void run(() => matchService.updateStatus(match.id, { status: "LOCKED" }), "Partido bloqueado")}>
                              <Lock className="size-4" />
                              Bloquear
                            </Button>
                          )}
                          {open && (
                            <Button size="sm" variant="danger-soft" onPress={() => setCancelling(match)}>
                              <X className="size-4" />
                              Cancelar
                            </Button>
                          )}
                          {match.status === "FINISHED" && (
                            <>
                              <Button size="sm" variant="secondary" onPress={() => setResultFor(match)}>
                                Corregir resultado
                              </Button>
                              <Button size="sm" variant="tertiary" onPress={() => void run(() => matchService.recalculateScore(match.id), "Puntuación recalculada")}>
                                <RefreshCw className="size-4" />
                                Recalcular
                              </Button>
                            </>
                          )}
                        </div>
                      </Card>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>

        <FormModal isOpen={!!resultFor} onClose={() => setResultFor(null)} title="Registrar resultado">
          {resultFor && (
            <MatchResultForm
              match={resultFor}
              onSuccess={() => {
                setResultFor(null);
                matches.reload();
              }}
            />
          )}
        </FormModal>

        <ConfirmDialog
          isOpen={!!cancelling}
          onClose={() => setCancelling(null)}
          title="¿Cancelar este partido?"
          description="Las predicciones de este partido no otorgarán puntos."
          confirmLabel="Cancelar partido"
          onConfirm={async () => {
            if (cancelling) await run(() => matchService.updateStatus(cancelling.id, { status: "CANCELLED" }), "Partido cancelado");
          }}
        />
      </PageContainer>
    </AppLayout>
  );
}
