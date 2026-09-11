/**
 * Builds RFC-4180-ish CSV text. Any cell containing a comma, quote, or newline is
 * wrapped in quotes with internal quotes doubled, so exported reports never break
 * when a task title/note happens to contain one of those characters.
 */
export function toCsv(headers: Array<string | number>, rows: Array<Array<string | number>>): string {
  return [headers, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n");
}

function csvCell(value: string | number): string {
  const text = String(value);
  return `"${text.replaceAll('"', '""')}"`;
}
