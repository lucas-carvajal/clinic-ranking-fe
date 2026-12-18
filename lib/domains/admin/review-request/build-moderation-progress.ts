import {
  reviewRequestStatusSchema,
  type ReviewRequestStatus,
} from "@/lib/contracts/submit.schema";
import {
  formatBerlinNumericDate,
  formatBerlinNumericDateTime,
} from "@/lib/domains/admin/berlin-datetime";

export type ModerationProgressSource = {
  requestStatus: string;
  publishAtDate?: string | null;
  verificationEmailIssue?: {
    id: string;
    reportedAt: string;
    resolvedAt: string | null;
    resolvedBy: string | null;
  } | null;
};

export type ProgressStepKey =
  | "eingereicht"
  | "email-verifiziert"
  | "zugehoerigkeit"
  | "freigegeben"
  | "veroeffentlicht"
  | "abgelehnt";

export type ProgressStepPalette =
  | "sand"
  | "slate"
  | "petrol"
  | "forest"
  | "rejected";

export type ProgressStepVisual = "done" | "active" | "upcoming";

export type ProgressStep = {
  key: ProgressStepKey;
  number: number;
  label: string;
  eyebrow: string;
  palette: ProgressStepPalette;
  visual: ProgressStepVisual;
  ariaCurrent: boolean;
};

export type ProgressInstruction = {
  bold: string;
  helper: string;
  palette: ProgressStepPalette;
};

export type ProgressEmailDetour =
  | {
      kind: "open";
      issueId: string;
      headerLine: string;
      strokeColor: "#d97706";
    }
  | {
      kind: "resolved-submitted";
      pillText: string;
      strokeColor: "#c98a2e";
    }
  | {
      kind: "history";
      summaryText: string;
      detailsText: string;
      strokeColor: "#c98a2e";
    };

export type ModerationProgressView = {
  steps: ProgressStep[];
  detour: ProgressEmailDetour | null;
  instruction: ProgressInstruction | null;
};

const STEP_LABELS: Record<ProgressStepKey, string> = {
  eingereicht: "Eingereicht",
  "email-verifiziert": "E-Mail verifiziert",
  zugehoerigkeit: "Zugehörigkeit geprüft",
  freigegeben: "Freigegeben",
  veroeffentlicht: "Veröffentlicht",
  abgelehnt: "Abgelehnt",
};

const STEP_PALETTES: Record<ProgressStepKey, ProgressStepPalette> = {
  eingereicht: "sand",
  "email-verifiziert": "slate",
  zugehoerigkeit: "petrol",
  freigegeben: "forest",
  veroeffentlicht: "forest",
  abgelehnt: "rejected",
};

function isReviewRequestStatus(status: string): status is ReviewRequestStatus {
  return reviewRequestStatusSchema.safeParse(status).success;
}

function hasScheduledPublishDate(publishAtDate?: string | null): boolean {
  return Boolean(publishAtDate?.trim());
}

function stepKeysFor(
  status: ReviewRequestStatus,
  scheduled: boolean,
): ProgressStepKey[] {
  if (status === "APPROVED" || (status === "PUBLISHED" && scheduled)) {
    return [
      "eingereicht",
      "email-verifiziert",
      "zugehoerigkeit",
      "freigegeben",
      "veroeffentlicht",
    ];
  }
  if (status === "REJECTED") {
    return ["eingereicht", "email-verifiziert", "zugehoerigkeit", "abgelehnt"];
  }
  return [
    "eingereicht",
    "email-verifiziert",
    "zugehoerigkeit",
    "veroeffentlicht",
  ];
}

function activeIndexFor(
  status: ReviewRequestStatus,
  stepCount: number,
): number {
  switch (status) {
    case "SUBMITTED":
      return 0;
    case "EMAIL_VERIFIED":
      return 1;
    case "AFFILIATION_VERIFIED":
      return 2;
    case "APPROVED":
      return 3;
    case "PUBLISHED":
    case "REJECTED":
      return stepCount - 1;
    default: {
      const _exhaustive: never = status;
      return _exhaustive;
    }
  }
}

function eyebrowFor(input: {
  key: ProgressStepKey;
  number: number;
  visual: ProgressStepVisual;
}): string {
  if (input.visual === "done") return "✓ ERLEDIGT";
  if (input.visual === "upcoming") return `SCHRITT ${input.number}`;
  if (input.key === "freigegeben") return "OPTIONAL · AKTUELL";
  if (input.key === "veroeffentlicht") return "✓ LIVE";
  if (input.key === "abgelehnt") return "✕ ABGELEHNT";
  return "AKTUELL";
}

function buildEmailDetour(
  status: ReviewRequestStatus,
  issue: ModerationProgressSource["verificationEmailIssue"],
): ProgressEmailDetour | null {
  if (!issue) return null;

  const isSubmitted = status === "SUBMITTED";
  if (issue.resolvedAt === null) {
    if (!isSubmitted) return null;
    const reported = formatBerlinNumericDateTime(issue.reportedAt);
    return {
      kind: "open",
      issueId: issue.id,
      headerLine: reported
        ? `E-Mail fehlt · gemeldet am ${reported}`
        : "E-Mail fehlt · gemeldet",
      strokeColor: "#d97706",
    };
  }

  if (isSubmitted) {
    const resolved = formatBerlinNumericDateTime(issue.resolvedAt);
    let pillText = "✓ Nachgefasst";
    if (issue.resolvedBy && resolved) {
      pillText = `✓ Nachgefasst · von ${issue.resolvedBy} am ${resolved}`;
    } else if (issue.resolvedBy) {
      pillText = `✓ Nachgefasst · von ${issue.resolvedBy}`;
    } else if (resolved) {
      pillText = `✓ Nachgefasst · am ${resolved}`;
    }
    return {
      kind: "resolved-submitted",
      pillText,
      strokeColor: "#c98a2e",
    };
  }

  const reported = formatBerlinNumericDateTime(issue.reportedAt);
  const resolved = formatBerlinNumericDateTime(issue.resolvedAt);
  const reportedPart = reported ? `Gemeldet am ${reported}` : "Gemeldet";
  const resolvedPart = resolved ? `Erledigt am ${resolved}` : "Erledigt";
  const byPart = issue.resolvedBy ? ` von ${issue.resolvedBy}` : "";

  return {
    kind: "history",
    summaryText: "✓ E-Mail fehlt · erledigt",
    detailsText: `${reportedPart} · ${resolvedPart}${byPart}`,
    strokeColor: "#c98a2e",
  };
}

function buildInstruction(
  status: ReviewRequestStatus,
  detour: ProgressEmailDetour | null,
  publishAtDate?: string | null,
): ProgressInstruction | null {
  switch (status) {
    case "SUBMITTED":
      if (detour?.kind === "open") return null;
      if (detour?.kind === "resolved-submitted") {
        return {
          bold: "Wartet auf Klick des Nutzers",
          helper: "Nachgefasst; Link wurde per Hand geschickt",
          palette: "sand",
        };
      }
      return {
        bold: "Wartet auf Klick des Nutzers",
        helper: "Kein Klick? Neuen Link erzeugen und per Hand schicken",
        palette: "sand",
      };
    case "EMAIL_VERIFIED":
      return {
        bold: "Du bist dran: Zugehörigkeit prüfen",
        helper: "Nachweis per E-Mail anfordern",
        palette: "slate",
      };
    case "AFFILIATION_VERIFIED":
      return {
        bold: "Du bist dran: Entscheidung treffen",
        helper: "Freigeben, direkt veröffentlichen oder ablehnen",
        palette: "petrol",
      };
    case "APPROVED": {
      const formattedPublishAt = publishAtDate
        ? formatBerlinNumericDate(publishAtDate)
        : null;
      return {
        bold: formattedPublishAt
          ? `Geplant: Veröffentlichung am ${formattedPublishAt}`
          : "Geplant: Veröffentlichung",
        helper: "Kann jederzeit direkt veröffentlicht oder abgelehnt werden",
        palette: "forest",
      };
    }
    case "PUBLISHED":
      return {
        bold: "Veröffentlicht",
        helper: "Bewertung ist live.",
        palette: "forest",
      };
    case "REJECTED":
      return {
        bold: "Abgelehnt",
        helper: "Anfrage wurde abgeschlossen und wird nicht veröffentlicht.",
        palette: "rejected",
      };
    default: {
      const _exhaustive: never = status;
      return _exhaustive;
    }
  }
}

export function buildModerationProgress(
  source: ModerationProgressSource,
): ModerationProgressView | null {
  if (!isReviewRequestStatus(source.requestStatus)) return null;

  const status = source.requestStatus;
  const scheduled = hasScheduledPublishDate(source.publishAtDate);
  const keys = stepKeysFor(status, scheduled);
  const activeIndex = activeIndexFor(status, keys.length);
  const detour = buildEmailDetour(status, source.verificationEmailIssue);
  const instruction = buildInstruction(status, detour, source.publishAtDate);

  const steps: ProgressStep[] = keys.map((key, index) => {
    const visual: ProgressStepVisual =
      index < activeIndex
        ? "done"
        : index === activeIndex
          ? "active"
          : "upcoming";
    const number = index + 1;
    return {
      key,
      number,
      label: STEP_LABELS[key],
      eyebrow: eyebrowFor({ key, number, visual }),
      palette: STEP_PALETTES[key],
      visual,
      ariaCurrent: visual === "active",
    };
  });

  return {
    steps,
    detour,
    instruction,
  };
}
