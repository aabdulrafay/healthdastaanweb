import { describe, expect, it } from "vitest";
import { formatDate, formatPakistanPhone, maskContactNumber } from "./display-formats";

describe("display formats", () => {
  it("keeps calendar dates stable and converts timestamps to Pakistan time", () => {
    expect(formatDate("2026-12-05", "en")).toBe("05 Dec 2026");
    expect(formatDate("2026-12-05T20:00:00Z", "en")).toBe("06 Dec 2026");
    expect(formatDate("2026-12-05", "ur")).toMatch(/^05 .* 2026$/);
  });

  it("formats phone numbers and never reveals a saved national identifier", () => {
    expect(formatPakistanPhone("03001234567")).toBe("+92 300 1234567");
    expect(maskContactNumber("+923001234567")).toBe("+92 3XX XXXXX67");
    expect(maskContactNumber("12345-1234567-3")).toBe("XXXXX-XXXXXXX-3");
    expect(maskContactNumber("XXXXX-XXXXXXX-X")).toBe("XXXXX-XXXXXXX-X");
    expect(maskContactNumber("test@example.test")).toBe("test@example.test");
  });
});
