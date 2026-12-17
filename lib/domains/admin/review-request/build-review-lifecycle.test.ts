import { describe, expect, it } from "vitest";

import {
  buildReviewLifecycle,
  formatLifecycleDate,
  formatLifecycleDateTime,
  formatLifecycleSpoken,
  type ReviewLifecycleSource,
} from "./build-review-lifecycle";

const CREATED = "2026-12-16T21:44:00.000Z";
const UPDATED = "2026-12-16T22:06:00.000Z";
const REPORTED = "2026-12-16T21:50:00.000Z";
const RESOLVED = "2026-12-16T22:10:00.000Z";
const PUBLISH = "2027-01-15T00:00:00.000Z";

function source(
  overrides: Partial<ReviewLifecycleSource> = {},
): ReviewLifecycleSource {
  return {
    requestStatus: "SUBMITTED",
    createdAt: CREATED,
    updatedAt: CREATED,
    publishAtDate: null,
    verificationEmailIssue: null,
    ...overrides,
  };
}

function current(view: NonNullable<ReturnType<typeof buildReviewLifecycle>>) {
  const step = view.steps.find((item) => item.ariaCurrent);
  expect(step).toBeDefined();
  return step!;
}

describe("lifecycle date formatters", () => {
  it("formats Berlin clock time as de-DE numeric datetime", () => {
    expect(formatLifecycleDateTime(CREATED)).toBe("16.12.2026, 22:44");
    expect(formatLifecycleDate(PUBLISH)).toBe("15.01.2027");
    expect(formatLifecycleSpoken(REPORTED)).toBe("am 16.12.2026 um 22:50");
  });

  it("returns null for invalid timestamps", () => {
    expect(formatLifecycleDateTime("not-a-date")).toBeNull();
    expect(formatLifecycleDate("nope")).toBeNull();
    expect(formatLifecycleSpoken("")).toBeNull();
  });
});

describe("buildReviewLifecycle", () => {
  it("hides the card when requestStatus is unknown", () => {
    expect(
      buildReviewLifecycle(source({ requestStatus: "UNKNOWN" })),
    ).toBeNull();
    expect(buildReviewLifecycle(source({ requestStatus: "" }))).toBeNull();
  });

  it("keeps SUBMITTED at step 1 of 4 with waiting copy", () => {
    const view = buildReviewLifecycle(source());
    expect(view).not.toBeNull();
    expect(view!.currentStepNumber).toBe(1);
    expect(view!.totalSteps).toBe(4);
    expect(view!.steps.map((step) => step.key)).toEqual([
      "eingereicht",
      "email-verifiziert",
      "zugehoerigkeit",
      "veroeffentlicht",
    ]);
    expect(view!.steps.map((step) => step.visual)).toEqual([
      "current",
      "upcoming",
      "upcoming",
      "upcoming",
    ]);
    expect(view!.steps.filter((step) => step.ariaCurrent)).toHaveLength(1);

    const step = current(view!);
    expect(step.label).toBe("Eingereicht");
    expect(step.showAktuell).toBe(true);
    expect(step.srState).toBe("aktueller Schritt");
    expect(step.description).toBe("Wartet auf E-Mail-Bestätigung des Nutzers");
    expect(step.guidance).toBe(
      "Kein Klick? Link erzeugen und per Hand schicken",
    );
    expect(step.createdLine).toBe("16.12.2026, 22:44");
    expect(step.updatedLine).toBeNull();
    expect(step.emailDetour).toBeNull();
    expect(view!.steps[1]?.description).toBe(
      "Du prüfst die Zugehörigkeit zur Klinik.",
    );
    expect(view!.steps[3]?.description).toBe(
      "Die Bewertung wird veröffentlicht.",
    );
  });

  it("puts updatedAt on the current step only when it differs from createdAt", () => {
    const view = buildReviewLifecycle(source({ updatedAt: UPDATED }));
    expect(current(view!).updatedLine).toBe("Aktualisiert 16.12.2026, 23:06");
    expect(view!.steps[1]?.updatedLine).toBeNull();
  });

  it("shows the open missing-email detour on SUBMITTED without changing the step count", () => {
    const view = buildReviewLifecycle(
      source({
        verificationEmailIssue: {
          reportedAt: REPORTED,
          resolvedAt: null,
          resolvedBy: null,
        },
      }),
    );
    expect(view!.totalSteps).toBe(4);
    expect(current(view!).description).toBe(
      "Du bist dran: Link per Hand an den Nutzer schicken",
    );
    expect(current(view!).guidance).toBeNull();
    expect(view!.steps[0]?.emailDetour).toEqual({
      kind: "open",
      reportedLabel: "gemeldet am 16.12.2026 um 22:50",
    });
  });

  it("keeps step 1 current after a manual follow-up while still SUBMITTED", () => {
    const view = buildReviewLifecycle(
      source({
        updatedAt: UPDATED,
        verificationEmailIssue: {
          reportedAt: REPORTED,
          resolvedAt: RESOLVED,
          resolvedBy: "verify-admin",
        },
      }),
    );
    const step = current(view!);
    expect(step.key).toBe("eingereicht");
    expect(step.description).toBe("Wartet auf E-Mail-Bestätigung des Nutzers");
    expect(step.guidance).toBe(
      "Kein Klick? Link erzeugen und per Hand schicken",
    );
    expect(step.emailDetour).toEqual({
      kind: "resolved-submitted",
      line: "Nachgefasst · von verify-admin am 16.12.2026, 23:10",
    });
  });

  it("moves EMAIL_VERIFIED to step 2 and stores missing-email history on step 1", () => {
    const view = buildReviewLifecycle(
      source({
        requestStatus: "EMAIL_VERIFIED",
        updatedAt: UPDATED,
        verificationEmailIssue: {
          reportedAt: REPORTED,
          resolvedAt: RESOLVED,
          resolvedBy: "verify-admin",
        },
      }),
    );
    expect(view!.currentStepNumber).toBe(2);
    expect(view!.totalSteps).toBe(4);
    expect(view!.steps[0]?.visual).toBe("done");
    expect(view!.steps[0]?.srState).toBe("erledigt");
    expect(view!.steps[0]?.description).toBe(
      "Der Nutzer bestätigt seine E-Mail-Adresse über den Link in der E-Mail.",
    );
    expect(view!.steps[0]?.emailDetour).toEqual({
      kind: "history",
      summary: "E-Mail fehlt · erledigt",
      reportedLine: "Gemeldet am 16.12.2026, 22:50",
      resolutionLine:
        "von verify-admin am 16.12.2026, 23:10 als erledigt markiert",
    });
    const step = current(view!);
    expect(step.label).toBe("E-Mail verifiziert");
    expect(step.description).toBe("Du bist dran: Zugehörigkeit prüfen");
    expect(step.guidance).toBe("Nachweis per E-Mail anfordern");
    expect(step.updatedLine).toBe("Aktualisiert 16.12.2026, 23:06");
    expect(step.createdLine).toBeNull();
  });

  it("uses automatic-close copy when history has no resolvedBy", () => {
    const view = buildReviewLifecycle(
      source({
        requestStatus: "AFFILIATION_VERIFIED",
        verificationEmailIssue: {
          reportedAt: REPORTED,
          resolvedAt: RESOLVED,
          resolvedBy: null,
        },
      }),
    );
    expect(view!.steps[0]?.emailDetour).toEqual({
      kind: "history",
      summary: "E-Mail fehlt · erledigt",
      reportedLine: "Gemeldet am 16.12.2026, 22:50",
      resolutionLine:
        "beim Verlassen von „Eingereicht“ automatisch geschlossen",
    });
  });

  it("puts AFFILIATION_VERIFIED on step 3 of 4", () => {
    const view = buildReviewLifecycle(
      source({ requestStatus: "AFFILIATION_VERIFIED" }),
    );
    expect(view!.currentStepNumber).toBe(3);
    expect(view!.totalSteps).toBe(4);
    expect(view!.steps.map((step) => step.visual)).toEqual([
      "done",
      "done",
      "current",
      "upcoming",
    ]);
    const step = current(view!);
    expect(step.label).toBe("Zugehörigkeit geprüft");
    expect(step.description).toBe("Du bist dran: freigeben oder ablehnen");
    expect(step.guidance).toBeNull();
    expect(view!.steps.some((item) => item.key === "freigegeben")).toBe(false);
  });

  it("inserts optional Freigegeben only while APPROVED", () => {
    const view = buildReviewLifecycle(
      source({
        requestStatus: "APPROVED",
        updatedAt: UPDATED,
        publishAtDate: PUBLISH,
      }),
    );
    expect(view!.currentStepNumber).toBe(4);
    expect(view!.totalSteps).toBe(5);
    expect(view!.steps.map((step) => step.key)).toEqual([
      "eingereicht",
      "email-verifiziert",
      "zugehoerigkeit",
      "freigegeben",
      "veroeffentlicht",
    ]);
    const step = current(view!);
    expect(step.showOptional).toBe(true);
    expect(step.showAktuell).toBe(true);
    expect(step.description).toBe("Wartet auf den Veröffentlichungstermin");
    expect(step.publishLine).toBe("Veröffentlichung am 15.01.2027");
    expect(step.updatedLine).toBe("Aktualisiert 16.12.2026, 23:06");
    expect(view!.steps[4]?.visual).toBe("upcoming");
    expect(view!.steps[4]?.srState).toBe("folgt");
  });

  it("omits the publish line when APPROVED has no publishAtDate", () => {
    const view = buildReviewLifecycle(source({ requestStatus: "APPROVED" }));
    expect(current(view!).publishLine).toBeNull();
  });

  it("marks every PUBLISHED step done, with aria-current on the last of four", () => {
    const view = buildReviewLifecycle(
      source({
        requestStatus: "PUBLISHED",
        updatedAt: UPDATED,
        publishAtDate: PUBLISH,
      }),
    );
    expect(view!.currentStepNumber).toBe(4);
    expect(view!.totalSteps).toBe(4);
    expect(view!.steps.some((step) => step.key === "freigegeben")).toBe(false);
    expect(view!.steps.every((step) => step.visual === "done")).toBe(true);
    const step = current(view!);
    expect(step.key).toBe("veroeffentlicht");
    expect(step.showAktuell).toBe(false);
    expect(step.srState).toBe("aktueller Schritt");
    expect(step.description).toBe(
      "Abgeschlossen · Die Bewertung ist veröffentlicht",
    );
    expect(step.updatedLine).toBe("Aktualisiert 16.12.2026, 23:06");
  });

  it("replaces the final step with rejected copy on REJECTED", () => {
    const view = buildReviewLifecycle(
      source({ requestStatus: "REJECTED", updatedAt: UPDATED }),
    );
    expect(view!.currentStepNumber).toBe(4);
    expect(view!.totalSteps).toBe(4);
    expect(view!.steps.map((step) => step.key)).toEqual([
      "eingereicht",
      "email-verifiziert",
      "zugehoerigkeit",
      "abgelehnt",
    ]);
    expect(view!.steps.map((step) => step.visual)).toEqual([
      "done",
      "done",
      "done",
      "rejected",
    ]);
    const step = current(view!);
    expect(step.label).toBe("Abgelehnt");
    expect(step.showAktuell).toBe(false);
    expect(step.srState).toBe("abgelehnt");
    expect(step.description).toBe(
      "Abgeschlossen · Die Bewertung wurde abgelehnt",
    );
    expect(step.updatedLine).toBe("Aktualisiert 16.12.2026, 23:06");
  });

  it("never treats the missing-email branch as an extra step", () => {
    const statuses = [
      "SUBMITTED",
      "EMAIL_VERIFIED",
      "AFFILIATION_VERIFIED",
      "APPROVED",
      "PUBLISHED",
      "REJECTED",
    ] as const;
    for (const requestStatus of statuses) {
      const withIssue = buildReviewLifecycle(
        source({
          requestStatus,
          verificationEmailIssue: {
            reportedAt: REPORTED,
            resolvedAt: requestStatus === "SUBMITTED" ? null : RESOLVED,
            resolvedBy: requestStatus === "SUBMITTED" ? null : "verify-admin",
          },
        }),
      );
      const withoutIssue = buildReviewLifecycle(source({ requestStatus }));
      expect(withIssue!.totalSteps).toBe(withoutIssue!.totalSteps);
      expect(withIssue!.steps).toHaveLength(withoutIssue!.steps.length);
    }
  });
});
