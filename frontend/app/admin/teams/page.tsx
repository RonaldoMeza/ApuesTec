"use client";

import { useState } from "react";
import { Button, Card } from "@heroui/react";
import { Flag, Pencil } from "lucide-react";
import { TeamForm } from "@/features/admin/components/TeamForm";
import { AdminRoute } from "@/features/auth/components/AdminRoute";
import { teamService } from "@/features/teams/services/team.service";
import type { TeamResponse } from "@/features/teams/types/team.types";
import { AppLayout } from "@/shared/components/AppLayout";
import { PageContainer, PageHeader } from "@/shared/components/Page";
import { EmptyState, ErrorState, ListSkeleton } from "@/shared/components/States";
import { useAsync } from "@/shared/hooks/useAsync";

export default function AdminTeamsPage() {
  return (
    <AdminRoute>
      <AdminTeamsContent />
    </AdminRoute>
  );
}

function AdminTeamsContent() {
  const teams = useAsync(teamService.list);
  const [selected, setSelected] = useState<TeamResponse | null>(null);

  return (
    <AppLayout>
      <PageContainer>
        <PageHeader title="Equipos" back={{ href: "/admin", label: "Administración" }} />
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="h-fit gap-4 p-5">
            <h2 className="font-semibold">{selected ? `Editar ${selected.name}` : "Nuevo equipo"}</h2>
            <TeamForm
              key={selected?.id ?? "new"}
              initialData={selected}
              onSuccess={() => {
                setSelected(null);
                teams.reload();
              }}
            />
            {selected && (
              <Button variant="tertiary" onPress={() => setSelected(null)}>
                Cancelar edición
              </Button>
            )}
          </Card>

          <div>
            {teams.loading ? (
              <ListSkeleton />
            ) : !teams.data ? (
              <ErrorState message={teams.error} onRetry={teams.reload} />
            ) : teams.data.length === 0 ? (
              <EmptyState icon={Flag} title="No hay equipos registrados" />
            ) : (
              <ul className="space-y-2">
                {teams.data.map((team) => (
                  <li key={team.id}>
                    <Card className="flex-row items-center justify-between gap-3 px-4 py-3">
                      <div className="min-w-0">
                        <p className="truncate font-medium">{team.name}</p>
                        <p className="text-xs text-muted">
                          {team.code} · {team.country}
                        </p>
                      </div>
                      <Button
                        isIconOnly
                        variant="ghost"
                        aria-label={`Editar ${team.name}`}
                        onPress={() => {
                          setSelected(team);
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                      >
                        <Pencil className="size-4" />
                      </Button>
                    </Card>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </PageContainer>
    </AppLayout>
  );
}
