"use client";

import { Label, NumberField } from "@heroui/react";

export const MAX_SCORE = 30;

interface ScoreStepperProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  isDisabled?: boolean;
}

/** Marcador de un equipo: se ajusta con botones grandes, pensado para el movil. */
export function ScoreStepper({ label, value, onChange, isDisabled }: ScoreStepperProps) {
  return (
    <NumberField
      value={value}
      onChange={(next) => onChange(Number.isNaN(next) ? 0 : next)}
      minValue={0}
      maxValue={MAX_SCORE}
      isDisabled={isDisabled}
      className="flex min-w-0 flex-1 flex-col items-center gap-2"
    >
      <Label className="max-w-full truncate text-sm text-muted">{label}</Label>
      <NumberField.Group className="w-full max-w-40">
        <NumberField.DecrementButton />
        <NumberField.Input className="w-full min-w-0 text-center text-2xl font-bold" />
        <NumberField.IncrementButton />
      </NumberField.Group>
    </NumberField>
  );
}
