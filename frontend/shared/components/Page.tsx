import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export function PageContainer({ children, narrow }: { children: React.ReactNode; narrow?: boolean }) {
  return <div className={`mx-auto w-full px-4 py-6 sm:py-10 ${narrow ? "max-w-2xl" : "max-w-6xl"}`}>{children}</div>;
}

interface PageHeaderProps {
  title: string;
  description?: string;
  back?: { href: string; label: string };
  actions?: React.ReactNode;
}

export function PageHeader({ title, description, back, actions }: PageHeaderProps) {
  return (
    <div className="mb-6 sm:mb-8">
      {back && (
        <Link href={back.href} className="mb-3 inline-flex min-h-8 items-center gap-1.5 text-sm text-muted hover:text-foreground">
          <ArrowLeft className="size-4" />
          {back.label}
        </Link>
      )}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold wrap-break-word sm:text-3xl">{title}</h1>
          {description && <p className="mt-1 text-sm text-muted sm:text-base">{description}</p>}
        </div>
        {actions}
      </div>
    </div>
  );
}
