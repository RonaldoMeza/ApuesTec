"use client";

import { useRouter } from "next/navigation";
import { Card, toast } from "@heroui/react";
import { ProtectedRoute } from "@/features/auth/components/ProtectedRoute";
import { RoomForm } from "@/features/rooms/components/RoomForm";
import { roomService } from "@/features/rooms/services/room.service";
import type { CreateRoomRequest } from "@/features/rooms/types/room.types";
import { AppLayout } from "@/shared/components/AppLayout";
import { PageContainer, PageHeader } from "@/shared/components/Page";

export default function CreateRoomPage() {
  return (
    <ProtectedRoute>
      <CreateRoomContent />
    </ProtectedRoute>
  );
}

function CreateRoomContent() {
  const router = useRouter();

  async function handleSubmit(data: CreateRoomRequest) {
    const room = await roomService.create(data);
    toast.success(`Sala "${room.name}" creada`);
    router.push(`/rooms/${room.id}`);
  }

  return (
    <AppLayout>
      <PageContainer narrow>
        <PageHeader title="Crear sala" description="Compite con tu clase o tus amigos" back={{ href: "/rooms", label: "Mis salas" }} />
        <Card className="p-5">
          <RoomForm onSubmit={handleSubmit} />
        </Card>
      </PageContainer>
    </AppLayout>
  );
}
