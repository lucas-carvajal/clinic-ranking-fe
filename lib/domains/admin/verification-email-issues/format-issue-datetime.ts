export function formatIssueDateTime(iso: string): { date: string; time: string } | null {
  const dateObj = new Date(iso);
  if (Number.isNaN(dateObj.getTime())) return null;

  const date = new Intl.DateTimeFormat("de-DE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(dateObj);
  const time = new Intl.DateTimeFormat("de-DE", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(dateObj);

  return { date, time };
}

export function formatAnfragenCount(count: number): string {
  return count === 1 ? "1 Anfrage" : `${count} Anfragen`;
}
