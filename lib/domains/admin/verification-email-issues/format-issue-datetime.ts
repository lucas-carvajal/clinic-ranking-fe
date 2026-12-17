import { formatBerlinDateParts } from "@/lib/domains/admin/berlin-datetime";

export function formatIssueDateTime(
  iso: string,
): { date: string; time: string } | null {
  return formatBerlinDateParts(iso);
}

export function formatAnfragenCount(count: number): string {
  return count === 1 ? "1 Anfrage" : `${count} Anfragen`;
}
