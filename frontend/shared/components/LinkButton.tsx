import Link from "next/link";
import { buttonVariants } from "@heroui/react";

interface LinkButtonProps {
  href: string;
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "tertiary" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
  fullWidth?: boolean;
  className?: string;
}

/** Enlace de navegacion con la apariencia de un boton de HeroUI. */
export function LinkButton({ href, children, variant = "primary", size = "md", fullWidth, className = "" }: LinkButtonProps) {
  return (
    <Link href={href} className={`${buttonVariants({ variant, size, fullWidth })} ${className}`}>
      {children}
    </Link>
  );
}
