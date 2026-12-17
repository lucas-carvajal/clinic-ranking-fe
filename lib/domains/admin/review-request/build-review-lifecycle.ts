import {
  reviewRequestStatusSchema,
  type ReviewRequestStatus,
} from "@/lib/contracts/submit.schema";

const BERLIN = "Europe/Berlin";

export type ReviewLifecycleSource = {
  requestStatus: string;
  createdAt: string;
  updatedAt: string;
  publishAtDate?: string | null;
  verificationEmailIssue?: {
    reportedAt: string;
    resolvedAt: string | null;
    resolvedBy: string | null;
  } | null;
};

export type LifecycleVisual = "done" | "current" | "upcoming" | "rejected";

export type LifecycleSrState =
  | "erledigt"
  | "aktueller Schritt"
  | "folgt"
  | "abgelehnt";

export type EmailDetourView =
  | { kind: "open"; reportedLabel: string }
  | { kind: "resolved-submitted"; line: string }
  | {
      kind: "history";
      summary: string;
      reportedLine: string;
      resolutionLine: string;
    };

export type ReviewLifecycleStepKey =
  | "eingereicht"
  | "email-verifiziert"
  | "zugehoerigkeit"
  | "freigegeben"
  | "veroeffentlicht"
  | "abgelehnt";

export type ReviewLifecycleStep = {
  key: ReviewLifecycleStepKey;
  number: number;
  label: string;
  visual: LifecycleVisual;
  srState: LifecycleSrState;
  ariaCurrent: boolean;
  showAktuell: boolean;
  showOptional: boolean;
  description: string;
  guidance: string | null;
  createdLine: string | null;
  updatedLine: string | null;
  publishLine: string | null;
  emailDetour: EmailDetourView | null;
};

export type ReviewLifecycleView = {
  currentStepNumber: number;
  totalSteps: number;
  steps: ReviewLifecycleStep[];
};

const LABELS: Record<ReviewLifecycleStepKey, string> = {
  eingereicht: "Eingereicht",
  "email-verifiziert": "E-Mail verifiziert",
  zugehoerigkeit: "Zugehörigkeit geprüft",
  freigegeben: "Freigegeben",
  veroeffentlicht: "Veröffentlicht",
  abgelehnt: "Abgelehnt",
};

const DEFAULT_DESCRIPTION: Record<ReviewLifecycleStepKey, string> = {
  eingereicht:
    "Der Nutzer bestätigt seine E-Mail-Adresse über den Link in der E-Mail.",
  "email-verifiziert": "Du prüfst die Zugehörigkeit zur Klinik.",
  zugehoerigkeit: "Du entscheidest: freigeben oder ablehnen.",
  freigegeben: "",
  veroeffentlicht: "Die Bewertung wird veröffentlicht.",
  abgelehnt: "Abgeschlossen · Die Bewertung wurde abgelehnt",
};

function isReviewRequestStatus(status: string): status is ReviewRequestStatus {
  return reviewRequestStatusSchema.safeParse(status).success;
}

function parseDate(iso: string): Date | null {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatLifecycleDateTime(iso: string): string | null {
  const date = parseDate(iso);
  if (!date) return null;
  return new Intl.DateTimeFormat("de-DE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: BERLIN,
  }).format(date);
}

export function formatLifecycleDate(iso: string): string | null {
  const date = parseDate(iso);
  if (!date) return null;
  return new Intl.DateTimeFormat("de-DE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: BERLIN,
  }).format(date);
}

export function formatLifecycleSpoken(iso: string): string | null {
  const date = parseDate(iso);
  if (!date) return null;
  const day = new Intl.DateTimeFormat("de-DE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: BERLIN,
  }).format(date);
  const time = new Intl.DateTimeFormat("de-DE", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: BERLIN,
  }).format(date);
  return `am ${day} um ${time}`;
}

function stepKeys(status: ReviewRequestStatus): ReviewLifecycleStepKey[] {
  if (status === "APPROVED") {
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

function currentIndex(status: ReviewRequestStatus): number {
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
      return 3;
    default: {
      const _exhaustive: never = status;
      return _exhaustive;
    }
  }
}

function visualFor(input: {
  key: ReviewLifecycleStepKey;
  index: number;
  current: number;
  status: ReviewRequestStatus;
}): LifecycleVisual {
  if (input.key === "abgelehnt") return "rejected";
  if (input.status === "PUBLISHED") return "done";
  if (input.index < input.current) return "done";
  if (input.index === input.current) return "current";
  return "upcoming";
}

function srStateFor(
  visual: LifecycleVisual,
  ariaCurrent: boolean,
): LifecycleSrState {
  if (visual === "rejected") return "abgelehnt";
  if (visual === "upcoming") return "folgt";
  if (ariaCurrent && visual === "current") return "aktueller Schritt";
  if (ariaCurrent && visual === "done") return "aktueller Schritt";
  return "erledigt";
}

function hasOpenIssue(source: ReviewLifecycleSource): boolean {
  return source.verificationEmailIssue?.resolvedAt === null;
}

function currentCopy(
  status: ReviewRequestStatus,
  openIssue: boolean,
): { now: string; guidance: string | null } {
  switch (status) {
    case "SUBMITTED":
      if (openIssue) {
        return {
          now: "Du bist dran: Link per Hand an den Nutzer schicken",
          guidance: null,
        };
      }
      return {
        now: "Wartet auf E-Mail-Bestätigung des Nutzers",
        guidance: "Kein Klick? Link erzeugen und per Hand schicken",
      };
    case "EMAIL_VERIFIED":
      return {
        now: "Du bist dran: Zugehörigkeit prüfen",
        guidance: "Nachweis per E-Mail anfordern",
      };
    case "AFFILIATION_VERIFIED":
      return { now: "Du bist dran: freigeben oder ablehnen", guidance: null };
    case "APPROVED":
      return { now: "Wartet auf den Veröffentlichungstermin", guidance: null };
    case "PUBLISHED":
      return {
        now: "Abgeschlossen · Die Bewertung ist veröffentlicht",
        guidance: null,
      };
    case "REJECTED":
      return {
        now: "Abgeschlossen · Die Bewertung wurde abgelehnt",
        guidance: null,
      };
    default: {
      const _exhaustive: never = status;
      return _exhaustive;
    }
  }
}

function buildEmailDetour(
  status: ReviewRequestStatus,
  issue: ReviewLifecycleSource["verificationEmailIssue"],
): EmailDetourView | null {
  if (!issue) return null;

  const isSubmitted = status === "SUBMITTED";
  if (issue.resolvedAt === null) {
    if (!isSubmitted) return null;
    const spoken = formatLifecycleSpoken(issue.reportedAt);
    return {
      kind: "open",
      reportedLabel: spoken ? `gemeldet ${spoken}` : "gemeldet",
    };
  }

  if (isSubmitted) {
    const when = formatLifecycleDateTime(issue.resolvedAt);
    let line = "Nachgefasst";
    if (issue.resolvedBy && when) {
      line = `Nachgefasst · von ${issue.resolvedBy} am ${when}`;
    } else if (issue.resolvedBy) {
      line = `Nachgefasst · von ${issue.resolvedBy}`;
    } else if (when) {
      line = `Nachgefasst · am ${when}`;
    }
    return { kind: "resolved-submitted", line };
  }

  const reported = formatLifecycleDateTime(issue.reportedAt);
  const resolvedWhen = formatLifecycleDateTime(issue.resolvedAt);
  return {
    kind: "history",
    summary: "E-Mail fehlt · erledigt",
    reportedLine: reported ? `Gemeldet am ${reported}` : "Gemeldet",
    resolutionLine: issue.resolvedBy
      ? resolvedWhen
        ? `von ${issue.resolvedBy} am ${resolvedWhen} als erledigt markiert`
        : `von ${issue.resolvedBy} als erledigt markiert`
      : "beim Verlassen von „Eingereicht“ automatisch geschlossen",
  };
}

function descriptionFor(input: {
  key: ReviewLifecycleStepKey;
  visual: LifecycleVisual;
  status: ReviewRequestStatus;
  now: string;
}): string {
  if (input.visual === "current") return input.now;
  if (input.key === "veroeffentlicht" && input.status === "PUBLISHED") {
    return "Abgeschlossen · Die Bewertung ist veröffentlicht";
  }
  if (input.key === "abgelehnt") {
    return "Abgeschlossen · Die Bewertung wurde abgelehnt";
  }
  return DEFAULT_DESCRIPTION[input.key];
}

export function buildReviewLifecycle(
  source: ReviewLifecycleSource,
): ReviewLifecycleView | null {
  if (!isReviewRequestStatus(source.requestStatus)) return null;

  const status = source.requestStatus;
  const keys = stepKeys(status);
  const current = currentIndex(status);
  const openIssue = hasOpenIssue(source);
  const copy = currentCopy(status, openIssue);
  const createdLine = formatLifecycleDateTime(source.createdAt);
  const updated =
    source.updatedAt !== source.createdAt
      ? formatLifecycleDateTime(source.updatedAt)
      : null;
  const publishDate = source.publishAtDate
    ? formatLifecycleDate(source.publishAtDate)
    : null;
  const detour = buildEmailDetour(status, source.verificationEmailIssue);

  const steps = keys.map((key, index) => {
    const visual = visualFor({ key, index, current, status });
    const ariaCurrent = index === current;
    const showAktuell = visual === "current";
    const step: ReviewLifecycleStep = {
      key,
      number: index + 1,
      label: LABELS[key],
      visual,
      srState: srStateFor(visual, ariaCurrent),
      ariaCurrent,
      showAktuell,
      showOptional: key === "freigegeben",
      description: descriptionFor({ key, visual, status, now: copy.now }),
      guidance: showAktuell ? copy.guidance : null,
      createdLine: index === 0 ? createdLine : null,
      updatedLine: ariaCurrent && updated ? `Aktualisiert ${updated}` : null,
      publishLine:
        key === "freigegeben" && publishDate
          ? `Veröffentlichung am ${publishDate}`
          : null,
      emailDetour: key === "eingereicht" ? detour : null,
    };
    return step;
  });

  return {
    currentStepNumber: current + 1,
    totalSteps: steps.length,
    steps,
  };
}
