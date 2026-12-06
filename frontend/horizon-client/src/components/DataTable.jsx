import { useState, useEffect, useCallback } from "react";
import { label, show } from "../utils/api";
import StatusBadge from "./StatusBadge";

export default function DataTable({ title, blurb, noun, fetchAll, fetchOne }) {
  
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);
  const [lookup, setLookup] = useState("");

  const load = useCallback(async () => {
    setRows(null);
    setError("");
    setSelected(null);
    try {
      setRows(await fetchAll());
    } catch (e) {
      setError(e.message);
    }
  }, [fetchAll]);

  useEffect(() => {
    load();
  }, [load]);

  const findById = async (e) => {
    e.preventDefault();
    const id = lookup.trim();
    if (!id) return;
    setError("");
    try {
      setSelected(await fetchOne(id));
    } catch (err) {
      setSelected(null);
      setError(`Could not find ${noun} "${id}": ${err.message}`);
    }
  };

  const columns = rows?.length ? Object.keys(rows[0]) : [];

  return (
    <>
      <h2>{title}</h2>
      <p className="sub">{blurb}</p>

      <form className="bar" onSubmit={findById}>
        <input aria-label={`${noun} ID`} placeholder={`${noun} ID`} value={lookup} onChange={(e) => setLookup(e.target.value)} />
        <button className="btn" type="submit">Find {noun}</button>
        <button className="btn ghost" type="button" onClick={load}>Reload list</button>
      </form>

      <div className="panel scroll">
        {error && <div className="msg err" role="alert">{error}</div>}
        {!error && rows === null && <div className="msg">Loading {title.toLowerCase()}…</div>}
        {rows && rows.length === 0 && <div className="msg">The API returned no {title.toLowerCase()}.</div>}
        {rows && rows.length > 0 && (
          <table>
            <thead>
              <tr>{columns.map((c) => <th key={c}>{label(c)}</th>)}</tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr
                  key={r.id ?? i}
                  className={selected === r ? "sel" : ""}
                  tabIndex={0}
                  onClick={() => setSelected(r)}
                  onKeyDown={(e) => e.key === "Enter" && setSelected(r)}
                >
                  {columns.map((c) => (
                    <td key={c}>{/status/i.test(c) ? <StatusBadge value={r[c]} /> : show(r[c])}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {selected && (
        <dl className="panel detail" aria-label={`${noun} details`}>
          {Object.entries(selected).map(([k, v]) => (
            <div key={k}>
              <dt>{label(k)}</dt>
              <dd>{/status/i.test(k) ? <StatusBadge value={v} /> : show(v)}</dd>
            </div>
          ))}
        </dl>
      )}
    </>
  );
}