"use client";

import Link from "next/link";
import { Card } from "@heroui/react";
import { ChevronRight, Flag, Volleyball } from "lucide-react";
import { AdminRoute } from "@/features/auth/components/AdminRoute";
import { AppLayout } from "@/shared/components/AppLayout";
import { PageContainer, PageHeader } from "@/shared/components/Page";

const SECTIONS = [
  { href: "/admin/teams", title: "Equipos", text: "Crear y editar equipos.", icon: Flag },
  { href: "/admin/matches", title: "Partidos", text: "Programar partidos, cambiar estados y registrar resultados.", icon: Volleyball },
];

export default function AdminPage() {
  return (
    <AdminRoute>
      <AppLayout>
        <PageContainer narrow>
          <PageHeader title="Administración" description="Gestiona equipos y partidos" />
          <div className="space-y-3">
            {SECTIONS.map(({ href, title, text, icon: Icon }) => (
              <Link key={href} href={href} className="block rounded-3xl focus-visible:outline-2 focus-visible:outline-accent">
                <Card className="flex-row items-center gap-4 p-5 transition-colors hover:bg-surface-secondary">
                  <Icon className="size-6 shrink-0 text-accent" aria-hidden />
                  <div className="min-w-0 flex-1">
                    <h2 className="font-semibold">{title}</h2>
                    <p className="text-sm text-muted">{text}</p>
                  </div>
                  <ChevronRight className="size-5 text-muted" aria-hidden />
                </Card>
              </Link>
            ))}
          </div>
        </PageContainer>
      </AppLayout>
    </AdminRoute>
  );
}
