import type { ReactNode } from "react";
import { Button } from "./button";

export function PageHeader({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4">
      <h1 className="text-hd-primary text-[length:var(--hd-type-h2)] font-bold">
        {title}
      </h1>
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
  return (
    <div
      role="alert"
      className="rounded-hd-field bg-hd-danger-background text-hd-danger space-y-2 p-4"
    >
      <p>{children}</p>
      {retry && (
        <Button variant="outline" onClick={retry}>
          Retry
        </Button>
      )}
    </div>
  );
}
export function LoadingSkeleton() {
  return (
    <div
      aria-label="Loading"
      role="status"
      className="min-h-hd-target rounded-hd-field bg-hd-surface-muted animate-pulse motion-reduce:animate-none"
    />
  );
}
