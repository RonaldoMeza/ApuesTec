import { Chip } from "@heroui/react";
import { Lock, Pencil } from "lucide-react";

export function PredictionStatus({ canEdit }: { canEdit: boolean }) {
  const Icon = canEdit ? Pencil : Lock;
  return (
    <Chip size="sm" variant="soft" color={canEdit ? "success" : "default"} className="gap-1">
      <Icon className="size-3" aria-hidden />
      {canEdit ? "Editable" : "Cerrada"}
    </Chip>
  );
}
