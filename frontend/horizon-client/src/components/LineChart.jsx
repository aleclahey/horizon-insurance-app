// Line chart in plain SVG. `data` is [{ label, count }]: x = label, y = count.
const W = 420, H = 220, L = 36, R = 16, T = 14, B = 36;

export default function LineChart({ title, data, note, unit = "policies" }) {
  const n = data.length;
  const max = Math.max(...data.map((d) => d.count), 1);
  const step = Math.max(1, Math.ceil(max / 4));
  const top = step * Math.ceil(max / step);
  const ticks = Array.from({ length: top / step + 1 }, (_, i) => i * step);

  const x = (i) => (n > 1 ? L + (i * (W - L - R)) / (n - 1) : (L + W - R) / 2);
  const y = (v) => T + (1 - v / top) * (H - T - B);

  const pts = data.map((d, i) => [x(i), y(d.count)]);
  const line = pts.map(([px, py]) => `${px},${py}`).join(" ");
  const area = `${x(0)},${y(0)} ${line} ${x(n - 1)},${y(0)}`;

  return (
    <section className="panel chart linechart" aria-label={title}>
      <h3>{title}</h3>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${title}: ${data.map((d) => `${d.label} ${d.count}`).join(", ")}`}>
        {ticks.map((t) => (
          <g key={t}>
            <line className="lgrid" x1={L} x2={W - R} y1={y(t)} y2={y(t)} />
            <text className="lax" x={L - 8} y={y(t) + 3} textAnchor="end">{t}</text>
          </g>
        ))}
        {n > 1 && <polygon className="larea" points={area} />}
        {n > 1 && <polyline className="lline" points={line} />}
        {pts.map(([px, py], i) => (
          <g key={i}>
            <circle className="ldot" cx={px} cy={py} r="4.5">
              <title>{`${data[i].count} ${unit} from ${data[i].label}`}</title>
            </circle>
            <text className="lax" x={px} y={H - B + 16} textAnchor="middle">{data[i].label}</text>
          </g>
        ))}
      </svg>
      {note && <p className="note">{note}</p>}
    </section>
  );
}