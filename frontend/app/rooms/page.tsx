"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button, Card, Chip, Tabs, toast } from "@heroui/react";
import { KeyRound, Lock, Plus, Search, Users } from "lucide-react";
import { ProtectedRoute } from "@/features/auth/components/ProtectedRoute";
import { inviteService } from "@/features/invites/services/invite.service";
import { RoomCard } from "@/features/rooms/components/RoomCard";
import { roomService } from "@/features/rooms/services/room.service";
import type { PublicRoom } from "@/features/rooms/types/room.types";
import { AppLayout } from "@/shared/components/AppLayout";
import { FormError } from "@/shared/components/FormError";
import { FormModal } from "@/shared/components/FormModal";
import { LinkButton } from "@/shared/components/LinkButton";
import { PageContainer, PageHeader } from "@/shared/components/Page";
import { CardGridSkeleton, EmptyState, ErrorState } from "@/shared/components/States";
import { TextInput } from "@/shared/components/TextInput";
import { useAsync } from "@/shared/hooks/useAsync";
import { errorMessage } from "@/shared/lib/errors";
import { plural } from "@/shared/lib/format";

export default function RoomsPage() {
  return (
    <ProtectedRoute>
      <RoomsContent />
    </ProtectedRoute>
  );
}

function RoomsContent() {
  return (
    <AppLayout>
      <PageContainer>
        <PageHeader
          title="Salas"
          description="Tus salas y las públicas de tu red"
          actions={
            <LinkButton href="/rooms/create">
              <Plus className="size-4" />
              Crear sala
            </LinkButton>
          }
        />
        <JoinByCode />
        <Tabs>
          <Tabs.ListContainer className="mb-4 max-w-sm">
            <Tabs.List aria-label="Salas">
              <Tabs.Tab id="mine">
                Mis salas
                <Tabs.Indicator />
              </Tabs.Tab>
              <Tabs.Tab id="discover">
                Públicas
                <Tabs.Indicator />
              </Tabs.Tab>
            </Tabs.List>
          </Tabs.ListContainer>
          <Tabs.Panel id="mine" className="p-0">
            <MyRooms />
          </Tabs.Panel>
          <Tabs.Panel id="discover" className="p-0">
            <PublicRooms />
          </Tabs.Panel>
        </Tabs>
      </PageContainer>
    </AppLayout>
  );
}

function JoinByCode() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [joining, setJoining] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (code.length !== 8) {
      setError("El código tiene 8 caracteres");
      return;
    }
    setJoining(true);
    try {
      const result = await inviteService.join(code);
      toast.success(`Te uniste a "${result.roomName}"`);
      router.push(`/rooms/${result.roomId}`);
    } catch (err) {
      setError(errorMessage(err, "Código inválido o expirado."));
      setJoining(false);
    }
  }

  return (
    <Card className="mb-6 p-4">
      <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row sm:items-start" noValidate>
        <div className="flex-1">
          <TextInput
            label="¿Tienes un código de invitación?"
            name="code"
            placeholder="Ej: K7M2QX9D"
            autoComplete="off"
            maxLength={8}
            value={code}
            onChange={(value) => {
              setCode(value.toUpperCase().replace(/[^A-Z0-9]/g, ""));
              setError("");
            }}
            error={error || null}
          />
        </div>
        <Button type="submit" isPending={joining} isDisabled={!code} className="sm:mt-6.5">
          <KeyRound className="size-4" />
          Unirme
        </Button>
      </form>
    </Card>
  );
}

function MyRooms() {
  const rooms = useAsync(roomService.listMyRooms);

  if (rooms.loading) return <CardGridSkeleton />;
  if (!rooms.data) return <ErrorState message={rooms.error} onRetry={rooms.reload} />;
  if (rooms.data.rooms.length === 0) {
    return (
      <EmptyState
        icon={Users}
        title="No perteneces a ninguna sala"
        description="Crea una o entra con un código de invitación."
        action={<LinkButton href="/rooms/create">Crear sala</LinkButton>}
      />
    );
  }
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {rooms.data.rooms.map((room) => (
        <RoomCard key={room.id} room={room} />
      ))}
    </div>
  );
}

function PublicRooms() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");
  const [selected, setSelected] = useState<PublicRoom | null>(null);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [joining, setJoining] = useState(false);
  const rooms = useAsync(() => roomService.searchPublic(debounced), debounced, "No pudimos buscar salas.");

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(query.trim()), 400);
    return () => clearTimeout(timer);
  }, [query]);

  function close() {
    setSelected(null);
    setPassword("");
    setError("");
  }

  async function join(room: PublicRoom, roomPassword?: string) {
    setJoining(true);
    try {
      const result = await roomService.joinPublic(room.id, roomPassword ? { password: roomPassword } : undefined);
      toast.success(`Te uniste a "${result.name}"`);
      router.push(`/rooms/${result.id}`);
    } catch (err) {
      const message = errorMessage(err, "No pudimos unirte a la sala.");
      if (roomPassword) setError(message);
      else toast.danger(message);
    } finally {
      setJoining(false);
    }
  }

  return (
    <>
      <div className="mb-4">
        <TextInput label="Buscar en tu red" name="q" type="search" placeholder="Nombre de la sala" value={query} onChange={setQuery} />
      </div>

      {rooms.loading ? (
        <CardGridSkeleton />
      ) : !rooms.data ? (
        <ErrorState message={rooms.error} onRetry={rooms.reload} />
      ) : rooms.data.rooms.length === 0 ? (
        <EmptyState icon={Search} title={debounced ? "No encontramos salas con ese nombre" : "No hay salas públicas en tu red"} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rooms.data.rooms.map((room) => (
            <Card key={room.id} className="gap-2 p-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="truncate font-semibold">{room.name}</h3>
                {room.hasPassword && (
                  <Chip size="sm" variant="soft" color="warning" className="gap-1">
                    <Lock className="size-3" aria-hidden />
                    Clave
                  </Chip>
                )}
              </div>
              {room.description && <p className="line-clamp-2 text-sm text-muted">{room.description}</p>}
              <p className="text-xs text-muted">
                {room.ownerName} · {plural(room.memberCount, "miembro")}
              </p>
              <Button
                fullWidth
                className="mt-auto"
                variant={room.isMember ? "secondary" : "primary"}
                isDisabled={room.isMember || joining}
                onPress={() => (room.hasPassword ? setSelected(room) : void join(room))}
              >
                {room.isMember ? "Ya eres miembro" : "Unirme"}
              </Button>
            </Card>
          ))}
        </div>
      )}

      <FormModal isOpen={!!selected} onClose={close} title={`Unirme a ${selected?.name ?? ""}`} description="Esta sala pide contraseña.">
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (selected && password) void join(selected, password);
          }}
        >
          <TextInput label="Contraseña" name="room-password" type="password" autoFocus value={password} onChange={setPassword} />
          <FormError message={error} />
          <Button type="submit" fullWidth isPending={joining} isDisabled={!password}>
            Unirme
          </Button>
        </form>
      </FormModal>
    </>
  );
}
