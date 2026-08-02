import { describe, expect, it } from "vitest";
import { computeSlaDueAt, isSlaBreached } from "../src/lib/sla";

describe("SLA helpers", () => {
  it("sets urgent due in 8 hours", () => {
    const from = new Date("2026-07-31T12:00:00Z");
    const due = computeSlaDueAt("URGENT", from);
    expect(due.toISOString()).toBe("2026-07-31T20:00:00.000Z");
  });

  it("marks open tickets past due as breached", () => {
    const due = new Date("2026-07-31T10:00:00Z");
    const now = new Date("2026-07-31T11:00:00Z");
    expect(isSlaBreached(due, "OPEN", now)).toBe(true);
    expect(isSlaBreached(due, "RESOLVED", now)).toBe(false);
  });
});
