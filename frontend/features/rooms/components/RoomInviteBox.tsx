"use client";

import { useState } from "react";
import { Button, Card, toast } from "@heroui/react";
import { Copy, Link2, QrCode, Timer } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { roomService } from "@/features/rooms/services/room.service";
import type { RoomInvite } from "@/features/rooms/types/room.types";
import { SelectInput } from "@/shared/components/SelectInput";
import { useCountdown } from "@/shared/hooks/useCountdown";
import { errorMessage } from "@/shared/lib/errors";

const DURATIONS = [1, 3, 5, 10, 15, 20].map((minutes) => ({
  id: String(minutes),
  label: minutes === 1 ? "1 minuto" : `${minutes} minutos`,
}));

export function RoomInviteBox({ roomId }: { roomId: string }) {
  const [duration, setDuration] = useState("5");
  const [invite, setInvite] = useState<RoomInvite | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleGenerate() {
    setLoading(true);
    try {
      setInvite(await roomService.createInvite(roomId, Number(duration)));
      toast.success("Invitación lista", { description: "La anterior dejó de funcionar." });
    } catch (err) {
      toast.danger(errorMessage(err, "No pudimos generar la invitación."));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="gap-4 p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <SelectInput label="Duración de la invitación" value={duration} onChange={setDuration} options={DURATIONS} />
        </div>
        <Button onPress={handleGenerate} isPending={loading}>
          <QrCode className="size-4" />
          {invite ? "Generar otra" : "Generar invitación"}
        </Button>
      </div>
      {invite && <InviteDetails key={invite.id} invite={invite} />}
    </Card>
  );
}

async function copy(text: string, what: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(`${what} copiado`);
  } catch {
    toast.danger("No pudimos copiar. Mantén presionado el texto para copiarlo.");
  }
}

function InviteDetails({ invite }: { invite: RoomInvite }) {
  const remaining = useCountdown(invite.expiresAt);

  if (!remaining) return <p className="text-center text-sm text-warning">La invitación expiró. Genera una nueva.</p>;

  return (
    <div className="flex flex-col items-center gap-4 border-t border-border pt-4">
      <div className="rounded-2xl bg-white p-3">
        <QRCodeSVG value={invite.joinUrl} size={176} title="Código QR de la invitación" />
      </div>
      <p className="font-mono text-3xl font-bold tracking-[0.3em] select-all">{invite.code}</p>
      <p className="inline-flex items-center gap-1.5 text-sm text-muted">
        <Timer className="size-4" aria-hidden />
        Expira en {remaining}
      </p>
      <div className="grid w-full grid-cols-2 gap-2">
        <Button variant="secondary" onPress={() => void copy(invite.code, "Código")}>
          <Copy className="size-4" />
          Código
        </Button>
        <Button variant="secondary" onPress={() => void copy(invite.joinUrl, "Enlace")}>
          <Link2 className="size-4" />
          Enlace
        </Button>
      </div>
    </div>
  );
}
