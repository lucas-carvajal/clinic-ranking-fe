import { describe, expect, it } from "vitest";

import {
  formatBerlinDateParts,
  formatBerlinLongDate,
  formatBerlinLongDateTime,
  formatBerlinNumericDate,
  formatBerlinNumericDateTime,
} from "./berlin-datetime";

const CREATED = "2026-12-16T21:44:00.000Z";
const PUBLISH = "2027-01-15T00:00:00.000Z";

describe("berlin datetime helpers", () => {
  it("formats numeric clock time in Europe/Berlin", () => {
    expect(formatBerlinDateParts(CREATED)).toEqual({
      date: "16.12.2026",
      time: "22:44",
    });
    expect(formatBerlinNumericDateTime(CREATED)).toBe("16.12.2026 um 22:44");
    expect(formatBerlinNumericDate(PUBLISH)).toBe("15.01.2027");
  });

  it("keeps Moderation's long-month wording, pinned to Europe/Berlin", () => {
    expect(formatBerlinLongDateTime(CREATED)).toBe(
      "16. Dezember 2026 um 22:44",
    );
    expect(formatBerlinLongDate(PUBLISH)).toBe("15. Januar 2027");
  });

  it("returns null for invalid numeric timestamps", () => {
    expect(formatBerlinDateParts("not-a-date")).toBeNull();
    expect(formatBerlinNumericDateTime("nope")).toBeNull();
    expect(formatBerlinNumericDate("")).toBeNull();
  });
});
