"use client";

import { useEffect, useRef, useState } from "react";
import Script from "next/script";
import { toast } from "@heroui/react";
import { useAuth } from "@/features/auth/context/AuthContext";
import { errorMessage } from "@/shared/lib/errors";

const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

interface GoogleIdentity {
  accounts: {
    id: {
      initialize: (options: { client_id: string; callback: (response: { credential: string }) => void }) => void;
      renderButton: (parent: HTMLElement, options: Record<string, string | number>) => void;
    };
  };
}

declare global {
  interface Window {
    google?: GoogleIdentity;
  }
}

/**
 * Boton oficial de Google Identity Services. Google entrega un ID token y el
 * backend lo verifica antes de emitir su propio JWT.
 */
export function GoogleSignInButton() {
  const { loginWithGoogle } = useAuth();
  const container = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!ready || !CLIENT_ID || !window.google || !container.current) return;

    window.google.accounts.id.initialize({
      client_id: CLIENT_ID,
      callback: ({ credential }) => {
        loginWithGoogle(credential).catch((error: unknown) => {
          toast.danger("No pudimos iniciar sesión con Google", { description: errorMessage(error) });
        });
      },
    });
    window.google.accounts.id.renderButton(container.current, {
      theme: "filled_black",
      size: "large",
      shape: "pill",
      text: "continue_with",
      locale: "es",
      width: Math.min(container.current.offsetWidth, 400),
    });
  }, [ready, loginWithGoogle]);

  if (!CLIENT_ID) return null;

  return (
    <>
      <Script src="https://accounts.google.com/gsi/client" onReady={() => setReady(true)} />
      <div className="my-4 flex items-center gap-3 text-xs text-muted">
        <span className="h-px flex-1 bg-border" />
        o continúa con
        <span className="h-px flex-1 bg-border" />
      </div>
      <div ref={container} className="flex min-h-11 w-full justify-center [color-scheme:light]" />
    </>
  );
}
