"use client";

import { Label, ListBox, Select } from "@heroui/react";

interface SelectInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { id: string; label: string }[];
  placeholder?: string;
  isDisabled?: boolean;
}

export function SelectInput({ label, value, onChange, options, placeholder, isDisabled }: SelectInputProps) {
  return (
    <Select
      fullWidth
      value={value || null}
      onChange={(key) => onChange(key === null ? "" : String(key))}
      placeholder={placeholder}
      isDisabled={isDisabled}
      className="flex flex-col gap-1.5"
    >
      <Label>{label}</Label>
      <Select.Trigger>
        <Select.Value />
        <Select.Indicator />
      </Select.Trigger>
      <Select.Popover>
        <ListBox className="max-h-64 overflow-y-auto">
          {options.map((option) => (
            <ListBox.Item key={option.id} id={option.id} textValue={option.label}>
              {option.label}
              <ListBox.ItemIndicator />
            </ListBox.Item>
          ))}
        </ListBox>
      </Select.Popover>
    </Select>
  );
}
