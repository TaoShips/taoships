export function formatDateIso(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function formatDateDisplay(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}
