import { Spinner } from "@heroui/react";

/** Solo para comprobar la sesion; el contenido usa siluetas (ver States). */
export function LoadingScreen({ message = "Cargando..." }: { message?: string }) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-3">
      <Spinner size="lg" />
      <p className="text-sm text-muted">{message}</p>
    </div>
  );
}
