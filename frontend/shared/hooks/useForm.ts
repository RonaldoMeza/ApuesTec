"use client";

import { useState } from "react";
import type { Validator } from "@/shared/lib/validation";

/**
 * Estado y validacion de un formulario. El error de un campo aparece cuando el
 * usuario sale de el o intenta enviar, no mientras empieza a escribir.
 */
export function useForm<T extends Record<string, string>>(
  initial: T,
  rules: Partial<Record<keyof T, Validator<T>>>,
) {
  const [values, setValues] = useState<T>(initial);
  const [touched, setTouched] = useState<Partial<Record<keyof T, boolean>>>({});

  const errorFor = (key: keyof T) => rules[key]?.(values[key], values) ?? null;

  return {
    values,
    /** Props listas para un TextInput. */
    field: (key: keyof T & string) => ({
      name: key,
      value: values[key],
      error: touched[key] ? errorFor(key) : null,
      onChange: (value: string) => setValues((prev) => ({ ...prev, [key]: value })),
      onBlur: () => setTouched((prev) => ({ ...prev, [key]: prev[key] || values[key] !== "" })),
    }),
    set: (key: keyof T, value: string) => setValues((prev) => ({ ...prev, [key]: value })),
    /** Marca todos los campos y devuelve si el formulario es valido. */
    validate: () => {
      const keys = Object.keys(rules) as (keyof T)[];
      setTouched(Object.fromEntries(keys.map((key) => [key, true])) as Partial<Record<keyof T, boolean>>);
      return keys.every((key) => !errorFor(key));
    },
    reset: () => {
      setValues(initial);
      setTouched({});
    },
  };
}
