"use client";

import { useState } from "react";
import { Button, Description, FieldError, Input, InputGroup, Label, TextArea, TextField } from "@heroui/react";
import { Eye, EyeOff } from "lucide-react";

interface TextInputProps {
  label: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  error?: string | null;
  description?: string;
  placeholder?: string;
  type?: "text" | "email" | "password" | "url" | "search";
  autoComplete?: string;
  multiline?: boolean;
  maxLength?: number;
  isDisabled?: boolean;
  autoFocus?: boolean;
}

export function TextInput({
  label, name, value, onChange, onBlur, error, description, placeholder,
  type = "text", autoComplete, multiline, maxLength, isDisabled, autoFocus,
}: TextInputProps) {
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";

  return (
    <TextField
      fullWidth
      name={name}
      value={value}
      onChange={onChange}
      onBlur={onBlur}
      type={isPassword && visible ? "text" : type}
      autoComplete={autoComplete}
      maxLength={maxLength}
      isInvalid={!!error}
      isDisabled={isDisabled}
      autoFocus={autoFocus}
      validationBehavior="aria"
      className="flex flex-col gap-1.5"
    >
      <Label>{label}</Label>
      {multiline ? (
        <TextArea placeholder={placeholder} rows={3} />
      ) : isPassword ? (
        <InputGroup fullWidth>
          <InputGroup.Input placeholder={placeholder} />
          <InputGroup.Suffix className="pr-1">
            <Button
              isIconOnly
              size="sm"
              variant="ghost"
              aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
              onPress={() => setVisible((v) => !v)}
            >
              {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </Button>
          </InputGroup.Suffix>
        </InputGroup>
      ) : (
        <Input placeholder={placeholder} />
      )}
      {description && !error && <Description>{description}</Description>}
      <FieldError>{error}</FieldError>
    </TextField>
  );
}
