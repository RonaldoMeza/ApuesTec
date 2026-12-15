"use client";

import { I18nProvider } from "react-aria-components";
import { AuthProvider } from "@/features/auth/context/AuthContext";
import { Toaster } from "@/shared/components/Toaster";

/** Proveedores globales. El idioma fija fechas y etiquetas accesibles en espanol. */
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <I18nProvider locale="es-PE">
      <AuthProvider>{children}</AuthProvider>
      <Toaster />
    </I18nProvider>
  );
}
