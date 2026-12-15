import { Alert } from "@heroui/react";

/** Error general de un formulario (el de cada campo va junto al campo). */
export function FormError({ message }: { message: string }) {
  if (!message) return null;
  return (
    <Alert status="danger" role="alert">
      <Alert.Indicator />
      <Alert.Content>
        <Alert.Title>{message}</Alert.Title>
      </Alert.Content>
    </Alert>
  );
}
