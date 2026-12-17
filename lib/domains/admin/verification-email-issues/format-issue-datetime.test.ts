import { describe, expect, it } from "vitest";

import { formatBerlinDateParts } from "@/lib/domains/admin/berlin-datetime";

import { formatIssueDateTime } from "./format-issue-datetime";

describe("formatIssueDateTime", () => {
  it("uses the shared Europe/Berlin date parts", () => {
    const iso = "2026-12-13T11:16:00.000Z";
    expect(formatIssueDateTime(iso)).toEqual(formatBerlinDateParts(iso));
    expect(formatIssueDateTime(iso)).toEqual({
      date: "13.12.2026",
      time: "12:16",
    });
  });
});
