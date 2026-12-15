"use client";

import { Button, Card, Chip } from "@heroui/react";
import { Timer, Users } from "lucide-react";
import type { InvitePreview } from "@/features/invites/types/invite.types";
import { LinkButton } from "@/shared/components/LinkButton";
import { useCountdown } from "@/shared/hooks/useCountdown";

interface InvitePreviewCardProps {
  invite: InvitePreview;
  onJoin: () => void;
  isJoining: boolean;
  isLoggedIn: boolean;
}

export function InvitePreviewCard({ invite, onJoin, isJoining, isLoggedIn }: InvitePreviewCardProps) {
  const remaining = useCountdown(invite.expiresAt);
  const expired = invite.isExpired || !remaining;

  return (
    <Card className="items-center gap-3 p-6 text-center">
      <Users className="size-10 text-accent" aria-hidden />
      <h2 className="text-xl font-bold wrap-break-word">{invite.roomName}</h2>
      {invite.roomDescription && <p className="text-sm text-muted">{invite.roomDescription}</p>}
      <Chip variant="soft" color={expired ? "danger" : "success"} className="gap-1">
        <Timer className="size-3" aria-hidden />
        {expired ? "Invitación expirada" : `Expira en ${remaining}`}
      </Chip>
      {!expired &&
        (isLoggedIn ? (
          <Button fullWidth onPress={onJoin} isPending={isJoining}>
            Unirme a la sala
          </Button>
        ) : (
          <>
            <LinkButton href="/login" fullWidth>
              Inicia sesión para unirte
            </LinkButton>
            <p className="text-xs text-muted">Después vuelve a abrir este enlace antes de que expire.</p>
          </>
        ))}
    </Card>
  );
}
