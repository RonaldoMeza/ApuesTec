import Image from "next/image";
import Link from "next/link";
import { Card } from "@heroui/react";

interface AuthScreenProps {
  title: string;
  children: React.ReactNode;
  footer: { text: string; href: string; link: string };
}

export function AuthScreen({ title, children, footer }: AuthScreenProps) {
  return (
    <div className="flex min-h-dvh items-center justify-center px-4 py-8">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center gap-3">
          <Link href="/">
            <Image src="/logo_apuestec.png" alt="ApuesTec" width={0} height={0} sizes="100vw" className="h-auto w-44" priority />
          </Link>
          <h1 className="text-xl font-semibold">{title}</h1>
        </div>
        <Card className="p-5">{children}</Card>
        <p className="mt-4 text-center text-sm text-muted">
          {footer.text}{" "}
          <Link href={footer.href} className="font-medium text-accent hover:underline">
            {footer.link}
          </Link>
        </p>
      </div>
    </div>
  );
}
