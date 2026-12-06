// Helpers that derive dashboard stats from whatever fields the API returns.
// Numeric strings (e.g. basePremium: "1250.50") count as numbers.

type Rec = object;
const get = (r: Rec, k: string) => (r as Record<string, unknown>)[k];

export function toNum(v: unknown): number | null {
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  if (typeof v === "string" && v.trim() !== "" && Number.isFinite(Number(v))) return Number(v);
  return null;
}
const distinct = (rows: Rec[], k: string) => new Set(rows.map((r) => String(get(r, k)))).size;

export function findNumberField(rows: Rec[], pattern: RegExp): string | null {
  if (!rows.length) return null;
  return Object.keys(rows[0]).find((k) => pattern.test(k) && rows.some((r) => toNum(get(r, k)) !== null)) ?? null;
}

// A text field with a handful of repeating values (type, status, city...).
export function findCategoryField(rows: Rec[], pattern: RegExp): string | null {
  if (!rows.length) return null;
  const keys = Object.keys(rows[0]).filter((k) => rows.some((r) => typeof get(r, k) === "string" && toNum(get(r, k)) === null));
  const preferred = keys.find((k) => pattern.test(k) && distinct(rows, k) <= 12);
  if (preferred) return preferred;
  const skip = /id$|name|email|phone|address|date|street/i;
  return keys.find((k) => !skip.test(k) && distinct(rows, k) >= 2 && distinct(rows, k) <= 8 && (rows.length < 4 || distinct(rows, k) < rows.length)) ?? null;
}

export function groupCounts(rows: Rec[], key: string, top = 6) {
  const counts = new Map<string, number>();
  rows.forEach((r) => {
    const v = get(r, key);
    const name = v == null || v === "" ? "Unknown" : String(v);
    counts.set(name, (counts.get(name) ?? 0) + 1);
  });
  const sorted = [...counts.entries()].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
  if (sorted.length <= top) return sorted;
  const rest = sorted.slice(top).reduce((s, g) => s + g.count, 0);
  return [...sorted.slice(0, top), { name: "Other", count: rest }];
}

export const sum = (rows: Rec[], key: string) => rows.reduce((s, r) => s + (toNum(get(r, key)) ?? 0), 0);

export function histogram(rows: Rec[], key: string, bins = 6) {
  const values = rows.map((r) => toNum(get(r, key))).filter((v): v is number => v !== null);
  if (!values.length) return [];
  const min = Math.min(...values);
  const max = Math.max(...values);
  const fmt = new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 1 });
  if (min === max) return [{ label: fmt.format(min), count: values.length }];
  const width = (max - min) / bins;
  const out = Array.from({ length: bins }, (_, i) => ({ label: fmt.format(min + width * i), count: 0 }));
  values.forEach((v) => out[Math.min(bins - 1, Math.floor((v - min) / width))].count++);
  return out;
}

export const money = (n: number) =>
  n.toLocaleString(undefined, { style: "currency", currency: "USD", maximumFractionDigits: 0 });