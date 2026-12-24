"use client";

import { useTranslations } from "next-intl";
import { ChevronLeft, ChevronRight } from "lucide-react";

export interface PaginationBarProps {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  onPageChange: (nextPage: number) => void;
  onLimitChange?: (nextLimit: number) => void;
  pageSizeOptions?: number[];
  loading?: boolean;
}

export function PaginationBar({
  page,
  limit,
  total,
  totalPages,
  onPageChange,
  onLimitChange,
  pageSizeOptions = [20, 50, 100],
  loading = false,
}: PaginationBarProps) {
  const ux = useTranslations("ux");
  const safeTotalPages = Math.max(1, totalPages || 1);
  const start = total === 0 ? 0 : (page - 1) * limit + 1;
  const end = total === 0 ? 0 : Math.min(total, page * limit);

  return (
    <nav
      aria-label={ux("pagination")}
      className="border-hd-border text-hd-text-secondary flex flex-col gap-3 border-t pt-3 text-xs sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex flex-wrap items-center gap-3">
        <span>
          {ux.rich("range", {
            start,
            end,
            total,
            b: (chunks) => (
              <strong className="text-hd-text-primary font-semibold">{chunks}</strong>
            ),
          })}
        </span>
        {onLimitChange && (
          <label className="inline-flex items-center gap-2">
            <span>{ux("rows")}</span>
            <select
              aria-label={ux("rows")}
              value={limit}
              disabled={loading}
              onChange={(e) => onLimitChange(Number(e.target.value))}
              className="border-hd-border text-hd-text-primary rounded-md border bg-transparent px-2 py-1 text-xs font-medium"
            >
              {pageSizeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={loading || page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="border-hd-border inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium hover:bg-black/5 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ChevronLeft className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
          {ux("prev")}
        </button>
        <span className="px-2 font-medium">
          {ux("page", { page, pages: safeTotalPages })}
        </span>
        <button
          type="button"
          disabled={loading || page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="border-hd-border inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium hover:bg-black/5 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {ux("next")}
          <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}
