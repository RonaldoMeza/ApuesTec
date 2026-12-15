"use client";

import { useRouter } from "next/navigation";
import { Button, Dropdown, Label } from "@heroui/react";
import { BarChart3, FileText, LayoutDashboard, LogOut, Shield, User } from "lucide-react";
import { useAuth } from "@/features/auth/context/AuthContext";
import { UserAvatar } from "@/shared/components/UserAvatar";

export function UserNav() {
  const { user, logout } = useAuth();
  const router = useRouter();

  if (!user) return null;

  const isAdmin = user.roles.some((r) => r === "ADMIN" || r === "SUPER_ADMIN");
  const items = [
    { id: "/dashboard", label: "Panel", icon: LayoutDashboard },
    { id: "/predictions", label: "Mis predicciones", icon: FileText },
    { id: "/stats", label: "Mis estadísticas", icon: BarChart3 },
    { id: "/profile", label: "Perfil", icon: User },
    ...(isAdmin ? [{ id: "/admin", label: "Administración", icon: Shield }] : []),
  ];

  return (
    <Dropdown>
      <Button variant="ghost" className="gap-2 px-1.5" aria-label="Menú de usuario">
        <UserAvatar name={user.fullName} src={user.avatarUrl} />
        <span className="hidden max-w-40 truncate text-sm lg:inline">{user.fullName}</span>
      </Button>
      <Dropdown.Popover placement="bottom end" className="min-w-56">
        <div className="px-3 pt-3 pb-1">
          <p className="truncate text-sm font-medium">{user.fullName}</p>
          <p className="truncate text-xs text-muted">{user.email}</p>
        </div>
        <Dropdown.Menu onAction={(key) => (key === "logout" ? void logout() : router.push(String(key)))}>
          {items.map(({ id, label, icon: Icon }) => (
            <Dropdown.Item key={id} id={id} textValue={label}>
              <Icon className="size-4 text-muted" />
              <Label>{label}</Label>
            </Dropdown.Item>
          ))}
          <Dropdown.Item id="logout" textValue="Cerrar sesión" variant="danger">
            <LogOut className="size-4 text-danger" />
            <Label>Cerrar sesión</Label>
          </Dropdown.Item>
        </Dropdown.Menu>
      </Dropdown.Popover>
    </Dropdown>
  );
}
