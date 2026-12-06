import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Button } from "./button";

export function PageHeader({
  title,
  action,
  description,
  className,
  size = "page",
}: {
  title: string;
  action?: ReactNode;
  description?: ReactNode;
  className?: string;
  size?: "compact" | "page" | "display";
}) {
  const sizes = {
    compact: "text-hd-h2",
    page: "text-hd-h1",
    display: "text-hd-h1 sm:text-hd-display",
  };
  return (
    <header
      className={cn("flex flex-wrap items-center justify-between gap-4", className)}
    >
      <div className="min-w-0 flex-1">
        <h1 className={cn("text-hd-primary font-bold", sizes[size])}>{title}</h1>
        {description && (
          <p className="text-hd-small text-hd-text-secondary mt-1">{description}</p>
        )}
      </div>
      {action}
    </header>
  );
}
export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-hd-field border-hd-border text-hd-text-secondary border p-4">
      {children}
    </p>
  );
}
export function ErrorState({
  children,
  retry,
}: {
  children: ReactNode;
  retry?: () => void;
}) {
  const t = useTranslations("workspace");
  return (
    <div
      role="alert"
      className="rounded-hd-field bg-hd-danger-background text-hd-danger space-y-2 p-4"
    >
      <p>{children}</p>
      {retry && (
        <Button variant="outline" onClick={retry}>
          {t("retry")}
        </Button>
      )}
    </div>
  );
}
export function LoadingSkeleton() {
  const t = useTranslations("workspace");
  return (
    <div
      aria-label={t("loading")}
      role="status"
      className="min-h-hd-target rounded-hd-field bg-hd-surface-muted animate-pulse motion-reduce:animate-none"
    />
  );
}
