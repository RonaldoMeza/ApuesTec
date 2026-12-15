"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Skeleton, toast } from "@heroui/react";
import { useAuth } from "@/features/auth/context/AuthContext";
import { InvitePreviewCard } from "@/features/invites/components/InvitePreviewCard";
import { inviteService } from "@/features/invites/services/invite.service";
import { AppLayout } from "@/shared/components/AppLayout";
import { LinkButton } from "@/shared/components/LinkButton";
import { PageContainer, PageHeader } from "@/shared/components/Page";
import { ErrorState } from "@/shared/components/States";
import { useAsync } from "@/shared/hooks/useAsync";
import { errorMessage } from "@/shared/lib/errors";

export default function JoinPage() {
  const { code } = useParams<{ code: string }>();
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();
  const invite = useAsync(() => inviteService.preview(code), code, "Invitación no encontrada o ya no está disponible.");
  const [joining, setJoining] = useState(false);

  async function handleJoin() {
    setJoining(true);
    try {
      const result = await inviteService.join(code);
      toast.success(`Te uniste a "${result.roomName}"`);
      router.push(`/rooms/${result.roomId}`);
    } catch (err) {
      toast.danger(errorMessage(err, "No pudimos unirte a la sala."));
      setJoining(false);
    }
  }

  return (
    <AppLayout>
      <PageContainer narrow>
        <PageHeader title="Te invitaron a una sala" />
        {invite.loading || isLoading ? (
          <Skeleton className="h-64 rounded-3xl" />
        ) : !invite.data ? (
          <div className="space-y-4">
            <ErrorState message={invite.error} />
            <LinkButton href="/rooms" variant="secondary" fullWidth>
              Ir a mis salas
            </LinkButton>
          </div>
        ) : (
          <InvitePreviewCard invite={invite.data} onJoin={handleJoin} isJoining={joining} isLoggedIn={isAuthenticated} />
        )}
      </PageContainer>
    </AppLayout>
  );
}
