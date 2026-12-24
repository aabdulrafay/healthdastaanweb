import { NextIntlClientProvider } from "next-intl";
import messages from "../../../messages/en.json";
import ur from "../../../messages/ur.json";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PaginationBar } from "./pagination-bar";

describe("PaginationBar", () => {
  it("disables the Urdu previous button on the first page", () => {
    render(
      <NextIntlClientProvider locale="ur" messages={ur}>
        <PaginationBar
          page={1}
          limit={20}
          total={45}
          totalPages={3}
          onPageChange={vi.fn()}
        />
      </NextIntlClientProvider>
    );
    expect(screen.getByRole("button", { name: ur.ux.prev })).toBeDisabled();
    expect(screen.getByRole("button", { name: ur.ux.next })).toBeEnabled();
  });
  it("renders range summary and triggers page and limit changes", () => {
    const onPageChange = vi.fn();
    const onLimitChange = vi.fn();

    render(
      <NextIntlClientProvider locale="en" messages={messages}>
        <PaginationBar
          page={1}
          limit={20}
          total={45}
          totalPages={3}
          onPageChange={onPageChange}
          onLimitChange={onLimitChange}
        />
      </NextIntlClientProvider>
    );

    expect(screen.getByText("1")).toBeInTheDocument();
    expect(screen.getAllByText("20").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("45")).toBeInTheDocument();
    expect(screen.getByText("Page 1 of 3")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Next/i }));
    expect(onPageChange).toHaveBeenCalledWith(2);

    fireEvent.change(screen.getByLabelText("Rows per page"), { target: { value: "50" } });
    expect(onLimitChange).toHaveBeenCalledWith(50);
  });
});
