"use client";

import { useCallback, useEffect, useState } from "react";
import { errorMessage } from "@/shared/lib/errors";

/** Carga datos al montar (o al cambiar `key`) y permite recargar o editar el resultado. */
export function useAsync<T>(load: () => Promise<T>, key = "", fallback = "No pudimos cargar la información.") {
  const [state, setState] = useState<{ key: string; data: T | null; error: string }>({ key, data: null, error: "" });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let cancelled = false;
    load()
      .then((data) => {
        if (!cancelled) setState({ key, data, error: "" });
      })
      .catch((error: unknown) => {
        if (!cancelled) setState({ key, data: null, error: errorMessage(error, fallback) });
      });
    return () => {
      cancelled = true;
    };
    // `load` cambia en cada render; `key` y `version` controlan cuando recargar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, version]);

  const stale = state.key !== key;
  return {
    data: stale ? null : state.data,
    error: stale ? "" : state.error,
    loading: stale || (state.data === null && !state.error),
    reload: useCallback(() => setVersion((v) => v + 1), []),
    setData: useCallback((data: T) => setState((prev) => ({ ...prev, data, error: "" })), []),
  };
}
