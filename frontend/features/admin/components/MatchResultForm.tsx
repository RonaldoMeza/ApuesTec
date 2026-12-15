"use client";

import { useState, type FormEvent } from "react";
import { Button, toast } from "@heroui/react";
import { matchService } from "@/features/matches/services/match.service";
import type { MatchResponse } from "@/features/matches/types/match.types";
import { FormError } from "@/shared/components/FormError";
import { ScoreStepper } from "@/shared/components/ScoreStepper";
import { errorMessage } from "@/shared/lib/errors";

export function MatchResultForm({ match, onSuccess }: { match: MatchResponse; onSuccess: () => void }) {
  const [home, setHome] = useState(match.homeScore ?? 0);
  const [away, setAway] = useState(match.awayScore ?? 0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await matchService.updateResult(match.id, { homeScore: home, awayScore: away });
      toast.success("Resultado registrado", { description: "Los puntos ya se calcularon." });
      onSuccess();
    } catch (err) {
      setError(errorMessage(err, "No pudimos registrar el resultado."));
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex items-end gap-3">
        <ScoreStepper label={match.homeTeam?.name ?? "Local"} value={home} onChange={setHome} />
        <ScoreStepper label={match.awayTeam?.name ?? "Visitante"} value={away} onChange={setAway} />
      </div>
      <FormError message={error} />
      <Button type="submit" fullWidth isPending={saving}>
        Registrar resultado
      </Button>
    </form>
  );
}
