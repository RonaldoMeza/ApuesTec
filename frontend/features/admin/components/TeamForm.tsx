"use client";

import { useState, type FormEvent } from "react";
import { Button, Form, toast } from "@heroui/react";
import { teamService } from "@/features/teams/services/team.service";
import type { TeamResponse } from "@/features/teams/types/team.types";
import { FormError } from "@/shared/components/FormError";
import { TextInput } from "@/shared/components/TextInput";
import { useForm } from "@/shared/hooks/useForm";
import { errorMessage } from "@/shared/lib/errors";
import { validators } from "@/shared/lib/validation";

interface TeamFormProps {
  onSuccess: () => void;
  initialData?: TeamResponse | null;
}

export function TeamForm({ onSuccess, initialData }: TeamFormProps) {
  const form = useForm(
    {
      name: initialData?.name ?? "",
      code: initialData?.code ?? "",
      country: initialData?.country ?? "",
      flagUrl: initialData?.flagUrl ?? "",
    },
    {
      name: validators.length("Nombre", 2, 150),
      code: validators.teamCode,
      country: validators.length("País", 2, 100),
      flagUrl: validators.optionalUrl,
    },
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (!form.validate()) return;
    setSaving(true);
    const payload = {
      name: form.values.name.trim(),
      code: form.values.code.trim().toUpperCase(),
      country: form.values.country.trim(),
      flagUrl: form.values.flagUrl.trim() || null,
    };
    try {
      if (initialData) await teamService.update(initialData.id, payload);
      else await teamService.create(payload);
      toast.success(initialData ? "Equipo actualizado" : "Equipo creado");
      if (!initialData) form.reset();
      onSuccess();
    } catch (err) {
      setError(errorMessage(err, "No pudimos guardar el equipo."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Form onSubmit={handleSubmit} className="flex flex-col gap-4" validationBehavior="aria">
      <TextInput label="Nombre del equipo" placeholder="Ej: Perú" maxLength={150} {...form.field("name")} />
      <TextInput label="Código" placeholder="Ej: PER" maxLength={10} {...form.field("code")} />
      <TextInput label="País" placeholder="Ej: Perú" maxLength={100} {...form.field("country")} />
      <TextInput label="URL de la bandera (opcional)" type="url" placeholder="https://..." {...form.field("flagUrl")} />
      <FormError message={error} />
      <Button type="submit" fullWidth isPending={saving}>
        {initialData ? "Guardar cambios" : "Crear equipo"}
      </Button>
    </Form>
  );
}
