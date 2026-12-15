"use client";

import { useState, type FormEvent } from "react";
import { Button, toast } from "@heroui/react";
import { DateTimeInput } from "@/shared/components/DateTimeInput";
import { matchService } from "@/features/matches/services/match.service";
import { teamService } from "@/features/teams/services/team.service";
import { FormError } from "@/shared/components/FormError";
import { SelectInput } from "@/shared/components/SelectInput";
import { useAsync } from "@/shared/hooks/useAsync";
import { errorMessage } from "@/shared/lib/errors";

export function MatchForm({ onSuccess }: { onSuccess: () => void }) {
  const teams = useAsync(teamService.list);
  const [homeTeamId, setHomeTeamId] = useState("");
  const [awayTeamId, setAwayTeamId] = useState("");
  const [startsAt, setStartsAt] = useState<Date | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const options = (teams.data ?? []).map((team) => ({ id: team.id, label: `${team.name} (${team.code})` }));

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!homeTeamId || !awayTeamId) return setError("Elige los dos equipos.");
    if (homeTeamId === awayTeamId) return setError("El equipo local y visitante deben ser distintos.");
    if (!startsAt) return setError("Indica la fecha y la hora del partido.");

    setError("");
    setSaving(true);
    try {
      await matchService.create({ homeTeamId, awayTeamId, startsAt: startsAt.toISOString() });
      toast.success("Partido creado");
      setHomeTeamId("");
      setAwayTeamId("");
      setStartsAt(null);
      onSuccess();
    } catch (err) {
      setError(errorMessage(err, "No pudimos crear el partido."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <SelectInput label="Equipo local" placeholder="Seleccionar" value={homeTeamId} onChange={setHomeTeamId} options={options} />
      <SelectInput label="Equipo visitante" placeholder="Seleccionar" value={awayTeamId} onChange={setAwayTeamId} options={options} />
      <DateTimeInput label="Fecha y hora" value={startsAt} onChange={setStartsAt} />
      <FormError message={error || teams.error} />
      <Button type="submit" fullWidth isPending={saving}>
        Crear partido
      </Button>
    </form>
  );
}
