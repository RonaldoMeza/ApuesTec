"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { BarChart3, FileText, Home, LogIn, Trophy, Users, Volleyball } from "lucide-react";
import { useAuth } from "@/features/auth/context/AuthContext";
import { UserNav } from "@/shared/components/UserNav";
import { LinkButton } from "@/shared/components/LinkButton";

const publicLinks = [
  { href: "/", label: "Inicio", icon: Home },
  { href: "/matches", label: "Partidos", icon: Volleyball },
  { href: "/leaderboard", label: "Ranking", icon: Trophy },
];

const memberLinks = [
  { href: "/dashboard", label: "Inicio", icon: Home },
  { href: "/matches", label: "Partidos", icon: Volleyball },
  { href: "/predictions", label: "Predicciones", icon: FileText },
  { href: "/rooms", label: "Salas", icon: Users },
  { href: "/leaderboard", label: "Ranking", icon: BarChart3 },
];

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  const pathname = usePathname();
  const links = isAuthenticated ? memberLinks : publicLinks;
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <div className="min-h-dvh">
      <header className="fixed inset-x-0 top-0 z-40 border-b border-border bg-background/85 backdrop-blur-lg">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
          <Link href="/" className="shrink-0">
            <Image src="/logo_apuestec.png" alt="ApuesTec" width={0} height={0} sizes="100vw" className="h-auto w-32 sm:w-40" priority />
          </Link>
          <nav className="hidden items-center gap-1 md:flex" aria-label="Principal">
            {links.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                aria-current={isActive(href) ? "page" : undefined}
                className="rounded-lg px-3 py-2 text-sm text-muted transition-colors hover:text-foreground aria-[current=page]:bg-surface-secondary aria-[current=page]:text-foreground"
              >
                {label}
              </Link>
            ))}
          </nav>
          {isAuthenticated ? (
            <UserNav />
          ) : (
            <div className="flex items-center gap-2">
              <LinkButton href="/login" variant="ghost" size="sm">
                <LogIn className="size-4" />
                Entrar
              </LinkButton>
              <LinkButton href="/register" size="sm" className="hidden sm:inline-flex">
                Crear cuenta
              </LinkButton>
            </div>
          )}
        </div>
      </header>

      <main className="pt-16 pb-24 md:pb-8">{children}</main>

      {/* Navegacion inferior: el pulgar llega a todas las secciones en el movil. */}
      <nav
        aria-label="Secciones"
        className="fixed inset-x-0 bottom-0 z-40 flex border-t border-border bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg md:hidden"
      >
        {links.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            aria-current={isActive(href) ? "page" : undefined}
            className="flex min-w-0 flex-1 flex-col items-center gap-1 py-2.5 text-[0.65rem] text-muted aria-[current=page]:text-accent"
          >
            <Icon className="size-5" aria-hidden />
            <span className="max-w-full truncate">{label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
