/**
 * Formats an ISO date for display, e.g. "13 déc. 2026, 14:30".
 */
export function formatDate(isoDate: string): string {
  return new Date(isoDate).toLocaleString("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
