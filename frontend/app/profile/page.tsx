"use client";

import { useState, type FormEvent } from "react";
import { Button, Card, Chip, Form, toast } from "@heroui/react";
import { ProtectedRoute } from "@/features/auth/components/ProtectedRoute";
import { useAuth } from "@/features/auth/context/AuthContext";
import { AppLayout } from "@/shared/components/AppLayout";
import { PageContainer, PageHeader } from "@/shared/components/Page";
import { TextInput } from "@/shared/components/TextInput";
import { UserAvatar } from "@/shared/components/UserAvatar";
import { useForm } from "@/shared/hooks/useForm";
import { errorMessage } from "@/shared/lib/errors";
import { validators } from "@/shared/lib/validation";

export default function ProfilePage() {
  return (
    <ProtectedRoute>
      <ProfileContent />
    </ProtectedRoute>
  );
}

function ProfileContent() {
  const { user, changePassword, logout } = useAuth();
  const form = useForm(
    { current: "", next: "", confirm: "" },
    {
      current: validators.required("La contraseña actual"),
      next: validators.password,
      confirm: (value, values) => (value === values.next ? null : "Las contraseñas no coinciden"),
    },
  );
  const [saving, setSaving] = useState(false);

  if (!user) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form.validate()) return;
    setSaving(true);
    try {
      await changePassword({ currentPassword: form.values.current, newPassword: form.values.next });
    } catch (err) {
      toast.danger(errorMessage(err, "No pudimos cambiar la contraseña. Revisa la contraseña actual."));
      setSaving(false);
    }
  }

  return (
    <AppLayout>
      <PageContainer narrow>
        <PageHeader title="Mi perfil" description="Tu información y la seguridad de tu cuenta" />

        <Card className="mb-4 flex-row items-center gap-4 p-5">
          <UserAvatar name={user.fullName} src={user.avatarUrl} size="lg" />
          <div className="min-w-0">
            <p className="truncate font-semibold">{user.fullName}</p>
            <p className="truncate text-sm text-muted">{user.email}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {user.roles.map((role) => (
                <Chip key={role} size="sm" variant="soft">
                  {role}
                </Chip>
              ))}
            </div>
          </div>
        </Card>

        <Card className="mb-4 p-5">
          <h2 className="mb-4 font-semibold">Cambiar contraseña</h2>
          <Form onSubmit={handleSubmit} className="flex flex-col gap-4" validationBehavior="aria">
            <TextInput label="Contraseña actual" type="password" autoComplete="current-password" isDisabled={saving} {...form.field("current")} />
            <TextInput label="Nueva contraseña" type="password" autoComplete="new-password" description="Mínimo 8 caracteres, con letras y números." isDisabled={saving} {...form.field("next")} />
            <TextInput label="Repite la nueva contraseña" type="password" autoComplete="new-password" isDisabled={saving} {...form.field("confirm")} />
            <Button type="submit" isPending={saving} className="sm:self-start">
              Cambiar contraseña
            </Button>
          </Form>
        </Card>

        <Button variant="danger-soft" fullWidth onPress={() => void logout()}>
          Cerrar sesión
        </Button>
      </PageContainer>
    </AppLayout>
  );
}
