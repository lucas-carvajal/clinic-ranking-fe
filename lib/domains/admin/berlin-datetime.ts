const TIME_ZONE = "Europe/Berlin";

function toDate(iso: string): Date | null {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatBerlinDateParts(
  iso: string,
): { date: string; time: string } | null {
  const date = toDate(iso);
  if (!date) return null;
  return {
    date: new Intl.DateTimeFormat("de-DE", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      timeZone: TIME_ZONE,
    }).format(date),
    time: new Intl.DateTimeFormat("de-DE", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: TIME_ZONE,
    }).format(date),
  };
}

export function formatBerlinNumericDateTime(iso: string): string | null {
  const parts = formatBerlinDateParts(iso);
  if (!parts) return null;
  return `${parts.date} um ${parts.time}`;
}

export function formatBerlinNumericDate(iso: string): string | null {
  return formatBerlinDateParts(iso)?.date ?? null;
}

export function formatBerlinLongDateTime(iso: string): string {
  return new Intl.DateTimeFormat("de-DE", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: TIME_ZONE,
  }).format(new Date(iso));
}

export function formatBerlinLongDate(iso: string): string {
  return new Intl.DateTimeFormat("de-DE", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: TIME_ZONE,
  }).format(new Date(iso));
}
