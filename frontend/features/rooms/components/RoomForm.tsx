"use client";

import { useState, type FormEvent } from "react";
import { Button, Form, Label, Switch } from "@heroui/react";
import type { CreateRoomRequest } from "@/features/rooms/types/room.types";
import { FormError } from "@/shared/components/FormError";
import { TextInput } from "@/shared/components/TextInput";
import { useForm } from "@/shared/hooks/useForm";
import { errorMessage } from "@/shared/lib/errors";
import { validators } from "@/shared/lib/validation";

interface RoomFormProps {
  onSubmit: (data: CreateRoomRequest) => Promise<void>;
  initialData?: { name: string; description?: string; visibility?: string; hasPassword?: boolean };
  disabled?: boolean;
}

export function RoomForm({ onSubmit, initialData, disabled }: RoomFormProps) {
  const [isPublic, setIsPublic] = useState(initialData?.visibility === "PUBLIC");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  // Una sala que ya tiene contrasena puede conservarla dejando el campo vacio.
  const canKeepPassword = !!initialData?.hasPassword;

  const form = useForm(
    { name: initialData?.name ?? "", description: initialData?.description ?? "", password: "" },
    {
      name: validators.length("Nombre", 3, 60),
      description: validators.maxLength(300),
      password: (value) => {
        if (!isPublic || (!value && canKeepPassword)) return null;
        return value.length >= 4 && value.length <= 50 ? null : "De 4 a 50 caracteres";
      },
    },
  );
  const isDisabled = disabled || saving;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (!form.validate()) return;
    setSaving(true);
    try {
      await onSubmit({
        name: form.values.name.trim(),
        description: form.values.description.trim(),
        visibility: isPublic ? "PUBLIC" : "PRIVATE",
        password: isPublic && form.values.password ? form.values.password : undefined,
      });
    } catch (err) {
      setError(errorMessage(err, "No pudimos guardar la sala."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Form onSubmit={handleSubmit} className="flex flex-col gap-4" validationBehavior="aria">
      <TextInput label="Nombre de la sala" placeholder="Ej: 5to B - Matemáticas" maxLength={60} isDisabled={isDisabled} {...form.field("name")} />
      <TextInput label="Descripción (opcional)" multiline maxLength={300} isDisabled={isDisabled} {...form.field("description")} />

      <Switch isSelected={isPublic} onChange={setIsPublic} isDisabled={isDisabled}>
        <Switch.Content className="flex w-full items-center justify-between gap-3">
          <span>
            <Label>Sala pública</Label>
            <span className="block text-xs text-muted">
              {isPublic ? "Visible en tu misma red, con contraseña." : "Solo se entra con invitación."}
            </span>
          </span>
          <Switch.Control>
            <Switch.Thumb />
          </Switch.Control>
        </Switch.Content>
      </Switch>

      {isPublic && (
        <TextInput
          label="Contraseña de la sala"
          type="password"
          autoComplete="new-password"
          description={canKeepPassword ? "Déjala vacía para conservar la actual." : "Quien la conozca podrá unirse."}
          maxLength={50}
          isDisabled={isDisabled}
          {...form.field("password")}
        />
      )}

      <FormError message={error} />
      {!disabled && (
        <Button type="submit" fullWidth isPending={saving}>
          {initialData ? "Guardar cambios" : "Crear sala"}
        </Button>
      )}
    </Form>
  );
}
