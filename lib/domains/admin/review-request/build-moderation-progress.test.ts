import { describe, expect, it } from "vitest";

import {
  buildModerationProgress,
  type ModerationProgressSource,
} from "./build-moderation-progress";

const ISSUE_ID = "550e8400-e29b-41d4-a716-446655440101";
const REPORTED_WINTER = "2026-12-16T21:50:00.000Z"; // 16.12.2026 um 22:50 CET
const RESOLVED_WINTER = "2026-12-16T22:01:00.000Z"; // 16.12.2026 um 23:01 CET
const REPORTED_SUMMER = "2026-07-10T10:15:00.000Z"; // 10.07.2026 um 12:15 CEST
const PUBLISH_WINTER = "2026-12-20T09:00:00.000Z"; // 20.12.2026 um 10:00 CET

function source(
  overrides: Partial<ModerationProgressSource> = {},
): ModerationProgressSource {
  return {
    requestStatus: "SUBMITTED",
    publishAtDate: null,
    verificationEmailIssue: null,
    ...overrides,
  };
}

describe("buildModerationProgress", () => {
  it("returns null for unknown statuses", () => {
    expect(buildModerationProgress(source({ requestStatus: "UNKNOWN" }))).toBeNull();
    expect(buildModerationProgress(source({ requestStatus: "" }))).toBeNull();
  });

  it("builds SUBMITTED plain as 4 steps with Sand active and waiting instruction", () => {
    const view = buildModerationProgress(source());
    expect(view).not.toBeNull();
    expect(view!.steps).toEqual([
      {
        key: "eingereicht",
        number: 1,
        label: "Eingereicht",
        eyebrow: "AKTUELL",
        palette: "sand",
        visual: "active",
        ariaCurrent: true,
      },
      {
        key: "email-verifiziert",
        number: 2,
        label: "E-Mail verifiziert",
        eyebrow: "SCHRITT 2",
        palette: "slate",
        visual: "upcoming",
        ariaCurrent: false,
      },
      {
        key: "zugehoerigkeit",
        number: 3,
        label: "Zugehörigkeit geprüft",
        eyebrow: "SCHRITT 3",
        palette: "petrol",
        visual: "upcoming",
        ariaCurrent: false,
      },
      {
        key: "veroeffentlicht",
        number: 4,
        label: "Veröffentlicht",
        eyebrow: "SCHRITT 4",
        palette: "forest",
        visual: "upcoming",
        ariaCurrent: false,
      },
    ]);
    expect(view!.detour).toBeNull();
    expect(view!.instruction).toEqual({
      bold: "Wartet auf Klick des Nutzers",
      helper: "Kein Klick? Neuen Link erzeugen und per Hand schicken",
      palette: "sand",
    });
  });

  it("builds SUBMITTED with open verificationEmailIssue (no instruction line)", () => {
    const view = buildModerationProgress(
      source({
        verificationEmailIssue: {
          id: ISSUE_ID,
          reportedAt: REPORTED_WINTER,
          resolvedAt: null,
          resolvedBy: null,
        },
      }),
    );

    expect(view!.steps).toHaveLength(4);
    expect(view!.detour).toEqual({
      kind: "open",
      issueId: ISSUE_ID,
      headerLine: "E-Mail fehlt · gemeldet am 16.12.2026 um 22:50",
      strokeColor: "#d97706",
    });
    expect(view!.instruction).toBeNull();
  });

  it("formats summer timestamps in Europe/Berlin (UTC+2)", () => {
    const view = buildModerationProgress(
      source({
        verificationEmailIssue: {
          id: ISSUE_ID,
          reportedAt: REPORTED_SUMMER,
          resolvedAt: null,
          resolvedBy: null,
        },
      }),
    );

    expect(view!.detour).toEqual({
      kind: "open",
      issueId: ISSUE_ID,
      headerLine: "E-Mail fehlt · gemeldet am 10.07.2026 um 12:15",
      strokeColor: "#d97706",
    });
  });

  it("builds SUBMITTED with resolved issue including resolvedBy", () => {
    const view = buildModerationProgress(
      source({
        verificationEmailIssue: {
          id: ISSUE_ID,
          reportedAt: REPORTED_WINTER,
          resolvedAt: RESOLVED_WINTER,
          resolvedBy: "Lucas",
        },
      }),
    );

    expect(view!.detour).toEqual({
      kind: "resolved-submitted",
      pillText: "✓ Nachgefasst · von Lucas am 16.12.2026 um 23:01",
      strokeColor: "#c98a2e",
    });
    expect(view!.instruction).toEqual({
      bold: "Wartet auf Klick des Nutzers",
      helper: "Nachgefasst; Link wurde per Hand geschickt",
      palette: "sand",
    });
  });

  it("drops 'von …' on resolved SUBMITTED issue when resolvedBy is null", () => {
    const view = buildModerationProgress(
      source({
        verificationEmailIssue: {
          id: ISSUE_ID,
          reportedAt: REPORTED_WINTER,
          resolvedAt: RESOLVED_WINTER,
          resolvedBy: null,
        },
      }),
    );

    expect(view!.detour).toEqual({
      kind: "resolved-submitted",
      pillText: "✓ Nachgefasst · am 16.12.2026 um 23:01",
      strokeColor: "#c98a2e",
    });
  });

  it("builds EMAIL_VERIFIED plain with Slate Blue active", () => {
    const view = buildModerationProgress(
      source({ requestStatus: "EMAIL_VERIFIED" }),
    );

    expect(view!.steps.map((s) => [s.key, s.visual, s.eyebrow])).toEqual([
      ["eingereicht", "done", "✓ ERLEDIGT"],
      ["email-verifiziert", "active", "AKTUELL"],
      ["zugehoerigkeit", "upcoming", "SCHRITT 3"],
      ["veroeffentlicht", "upcoming", "SCHRITT 4"],
    ]);
    expect(view!.detour).toBeNull();
    expect(view!.instruction).toEqual({
      bold: "Du bist dran: Zugehörigkeit prüfen",
      helper: "Nachweis per E-Mail anfordern",
      palette: "slate",
    });
  });

  it("builds EMAIL_VERIFIED history detour with and without resolvedBy", () => {
    const withActor = buildModerationProgress(
      source({
        requestStatus: "EMAIL_VERIFIED",
        verificationEmailIssue: {
          id: ISSUE_ID,
          reportedAt: REPORTED_WINTER,
          resolvedAt: "2026-12-16T22:06:00.000Z",
          resolvedBy: "Lucas",
        },
      }),
    );
    expect(withActor!.detour).toEqual({
      kind: "history",
      summaryText: "✓ E-Mail fehlt · erledigt",
      detailsText:
        "Gemeldet am 16.12.2026 um 22:50 · Erledigt am 16.12.2026 um 23:06 von Lucas",
      strokeColor: "#c98a2e",
    });

    const autoClosed = buildModerationProgress(
      source({
        requestStatus: "EMAIL_VERIFIED",
        verificationEmailIssue: {
          id: ISSUE_ID,
          reportedAt: REPORTED_WINTER,
          resolvedAt: "2026-12-16T22:06:00.000Z",
          resolvedBy: null,
        },
      }),
    );
    expect(autoClosed!.detour).toEqual({
      kind: "history",
      summaryText: "✓ E-Mail fehlt · erledigt",
      detailsText:
        "Gemeldet am 16.12.2026 um 22:50 · Erledigt am 16.12.2026 um 23:06",
      strokeColor: "#c98a2e",
    });
  });

  it("ignores an unresolved issue once past SUBMITTED", () => {
    const view = buildModerationProgress(
      source({
        requestStatus: "EMAIL_VERIFIED",
        verificationEmailIssue: {
          id: ISSUE_ID,
          reportedAt: REPORTED_WINTER,
          resolvedAt: null,
          resolvedBy: null,
        },
      }),
    );
    expect(view!.detour).toBeNull();
  });

  it("builds AFFILIATION_VERIFIED with Petrol active", () => {
    const view = buildModerationProgress(
      source({ requestStatus: "AFFILIATION_VERIFIED" }),
    );

    expect(view!.steps.map((s) => [s.key, s.visual, s.eyebrow])).toEqual([
      ["eingereicht", "done", "✓ ERLEDIGT"],
      ["email-verifiziert", "done", "✓ ERLEDIGT"],
      ["zugehoerigkeit", "active", "AKTUELL"],
      ["veroeffentlicht", "upcoming", "SCHRITT 4"],
    ]);
    expect(view!.instruction).toEqual({
      bold: "Du bist dran: Entscheidung treffen",
      helper: "Freigeben, direkt veröffentlichen oder ablehnen",
      palette: "petrol",
    });
  });

  it("builds APPROVED as 5 steps with Freigegeben active and formatted publishAtDate", () => {
    const view = buildModerationProgress(
      source({
        requestStatus: "APPROVED",
        publishAtDate: PUBLISH_WINTER,
      }),
    );

    expect(view!.steps.map((s) => [s.key, s.visual, s.eyebrow, s.ariaCurrent])).toEqual([
      ["eingereicht", "done", "✓ ERLEDIGT", false],
      ["email-verifiziert", "done", "✓ ERLEDIGT", false],
      ["zugehoerigkeit", "done", "✓ ERLEDIGT", false],
      ["freigegeben", "active", "OPTIONAL · AKTUELL", true],
      ["veroeffentlicht", "upcoming", "SCHRITT 5", false],
    ]);
    expect(view!.instruction).toEqual({
      bold: "Geplant: Veröffentlichung am 20.12.2026 um 10:00",
      helper: "Kann jederzeit direkt veröffentlicht oder abgelehnt werden",
      palette: "forest",
    });
  });

  it("falls back cleanly on APPROVED when publishAtDate is absent", () => {
    const view = buildModerationProgress(
      source({ requestStatus: "APPROVED", publishAtDate: null }),
    );

    expect(view!.instruction?.bold).toBe("Geplant: Veröffentlichung");
  });

  it("builds direct PUBLISHED (no publishAtDate) as 4 steps with LIVE active", () => {
    const view = buildModerationProgress(
      source({ requestStatus: "PUBLISHED", publishAtDate: null }),
    );

    expect(view!.steps.map((s) => [s.key, s.visual, s.eyebrow, s.ariaCurrent])).toEqual([
      ["eingereicht", "done", "✓ ERLEDIGT", false],
      ["email-verifiziert", "done", "✓ ERLEDIGT", false],
      ["zugehoerigkeit", "done", "✓ ERLEDIGT", false],
      ["veroeffentlicht", "active", "✓ LIVE", true],
    ]);
    expect(view!.instruction).toEqual({
      bold: "Veröffentlicht",
      helper: "Bewertung ist live.",
      palette: "forest",
    });
  });

  it("builds scheduled PUBLISHED (with publishAtDate) as 5 steps with Freigegeben done", () => {
    const view = buildModerationProgress(
      source({
        requestStatus: "PUBLISHED",
        publishAtDate: PUBLISH_WINTER,
      }),
    );

    expect(view!.steps.map((s) => [s.key, s.visual, s.eyebrow, s.ariaCurrent])).toEqual([
      ["eingereicht", "done", "✓ ERLEDIGT", false],
      ["email-verifiziert", "done", "✓ ERLEDIGT", false],
      ["zugehoerigkeit", "done", "✓ ERLEDIGT", false],
      ["freigegeben", "done", "✓ ERLEDIGT", false],
      ["veroeffentlicht", "active", "✓ LIVE", true],
    ]);
    expect(view!.instruction).toEqual({
      bold: "Veröffentlicht",
      helper: "Bewertung ist live.",
      palette: "forest",
    });
  });

  it("builds REJECTED as 4 steps with Abgelehnt replacing step 4", () => {
    const view = buildModerationProgress(
      source({
        requestStatus: "REJECTED",
        publishAtDate: PUBLISH_WINTER,
      }),
    );

    expect(view!.steps.map((s) => [s.key, s.visual, s.eyebrow, s.ariaCurrent])).toEqual([
      ["eingereicht", "done", "✓ ERLEDIGT", false],
      ["email-verifiziert", "done", "✓ ERLEDIGT", false],
      ["zugehoerigkeit", "done", "✓ ERLEDIGT", false],
      ["abgelehnt", "active", "✕ ABGELEHNT", true],
    ]);
    expect(view!.instruction).toEqual({
      bold: "Abgelehnt",
      helper: "Anfrage wurde abgeschlossen und wird nicht veröffentlicht.",
      palette: "rejected",
    });
  });
});
