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

export function LoginForm() {
  const { login } = useAuth();
  const form = useForm(
    { email: "", password: "" },
    { email: validators.email, password: validators.required("La contraseña") },
  );
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (!form.validate()) return;

    setLoading(true);
    try {
      await login({ email: form.values.email.trim(), password: form.values.password });
    } catch (err) {
      setError(errorMessage(err, "No pudimos iniciar sesión."));
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Form onSubmit={handleSubmit} className="flex flex-col gap-4" validationBehavior="aria">
        <TextInput label="Correo electrónico" type="email" autoComplete="email" placeholder="correo@ejemplo.com" isDisabled={loading} {...form.field("email")} />
        <TextInput label="Contraseña" type="password" autoComplete="current-password" isDisabled={loading} {...form.field("password")} />
        <FormError message={error} />
        <Button type="submit" fullWidth isPending={loading}>
          {loading ? "Entrando..." : "Iniciar sesión"}
        </Button>
      </Form>
      <GoogleSignInButton />
    </>
  );
}
