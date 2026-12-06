// One place that defines which CSS color class each policy status gets.
const ALIASES = { canceled: "cancelled" };
const KNOWN = ["active", "cancelled", "lapsed", "pending"];

export const statusClass = (value) => {
  const k = String(value ?? "").toLowerCase();
  const key = ALIASES[k] ?? k;
  return KNOWN.includes(key) ? `st-${key}` : "";
};

export default function StatusBadge({ value }) {
  return <span className={`badge ${statusClass(value)}`}>{value == null || value === "" ? "–" : String(value)}</span>;
}