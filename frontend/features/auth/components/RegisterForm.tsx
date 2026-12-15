"use client";

import { useState, type FormEvent } from "react";
import { Button, Form } from "@heroui/react";
import { useAuth } from "@/features/auth/context/AuthContext";
import { GoogleSignInButton } from "@/features/auth/components/GoogleSignInButton";
import { FormError } from "@/shared/components/FormError";
import { TextInput } from "@/shared/components/TextInput";
import { useForm } from "@/shared/hooks/useForm";
import { errorMessage } from "@/shared/lib/errors";
import { validators } from "@/shared/lib/validation";

export function RegisterForm() {
  const { register } = useAuth();
  const form = useForm(
    { fullName: "", email: "", password: "", confirm: "" },
    {
      fullName: validators.length("Nombre", 2, 150),
      email: validators.email,
      password: validators.password,
      confirm: (value, values) => (value === values.password ? null : "Las contraseñas no coinciden"),
    },
  );
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (!form.validate()) return;

    setLoading(true);
    try {
      const { fullName, email, password } = form.values;
      await register({ fullName: fullName.trim(), email: email.trim(), password });
    } catch (err) {
      setError(errorMessage(err, "No pudimos crear tu cuenta."));
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Form onSubmit={handleSubmit} className="flex flex-col gap-4" validationBehavior="aria">
        <TextInput label="Nombre completo" autoComplete="name" placeholder="Tu nombre" isDisabled={loading} {...form.field("fullName")} />
        <TextInput label="Correo electrónico" type="email" autoComplete="email" placeholder="correo@ejemplo.com" isDisabled={loading} {...form.field("email")} />
        <TextInput label="Contraseña" type="password" autoComplete="new-password" description="Mínimo 8 caracteres, con letras y números." isDisabled={loading} {...form.field("password")} />
        <TextInput label="Repite la contraseña" type="password" autoComplete="new-password" isDisabled={loading} {...form.field("confirm")} />
        <FormError message={error} />
        <Button type="submit" fullWidth isPending={loading}>
          {loading ? "Creando cuenta..." : "Crear cuenta"}
        </Button>
      </Form>
      <GoogleSignInButton />
    </>
  );
}
