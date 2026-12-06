import { statusClass } from "./StatusBadge";

// Donut chart in plain SVG. Known statuses use their status colors (see index.css);
// any other category falls back to the palette below.
const PALETTE = ["#0e5a63", "#c77d0a", "#5b4aa5", "#a62b2b", "#23743f", "#5d6b78", "#8a4f7d"];
const R = 40;
const C = 2 * Math.PI * R;

export default function PieChart({ title, data, centerLabel = "total" }) {
  const total = data.reduce((s, d) => s + d.count, 0) || 1;
  const gap = data.length > 1 ? 1 : 0;
  let acc = 0;

  const slices = data.map((d, i) => {
    const len = (d.count / total) * C;
    const offset = acc;
    acc += len;
    return { ...d, len, offset, cls: statusClass(d.name), fb: PALETTE[i % PALETTE.length], pct: Math.round((d.count / total) * 100) };
  });

  return (
    <section className="panel chart" aria-label={title}>
      <h3>{title}</h3>
      <div className="pie">
        <svg viewBox="0 0 120 120" role="img" aria-label={`${title}: ${slices.map((s) => `${s.name} ${s.count}`).join(", ")}`}>
          <g transform="rotate(-90 60 60)">
            {slices.map((s) => (
              <circle
                key={s.name}
                cx="60"
                cy="60"
                r={R}
                className={`pslice ${s.cls}`}
                style={{ "--fb": s.fb }}
                strokeDasharray={`${Math.max(s.len - gap, 0.01)} ${C}`}
                strokeDashoffset={-s.offset}
              >
                <title>{`${s.name}: ${s.count} (${s.pct}%)`}</title>
              </circle>
            ))}
          </g>
          <text x="60" y="58" textAnchor="middle" className="ptotal">{total}</text>
          <text x="60" y="73" textAnchor="middle" className="plabel">{centerLabel}</text>
        </svg>
        <ul className="legend">
          {slices.map((s) => (
            <li key={s.name}>
              <span className={`swatch ${s.cls}`} style={{ "--fb": s.fb }} />
              <span className="lname">{s.name}</span>
              <span className="lval">{s.count} · {s.pct}%</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}