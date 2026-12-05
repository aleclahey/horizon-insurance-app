//Helper component
import { useState, useEffect, useCallback } from "react";
import { label, show } from "../utils/api";

// Shared list + lookup + detail view. Columns generated based on API response.
export default function DataTable({ title, blurb, item, fetchAll, fetchOne }) {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);
  const [lookup, setLookup] = useState("");

  const load = useCallback(async () => {
    setRows([]);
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
      setError(`Could not find ${item} "${id}": ${err.message}`);
    }
  };

  const columns = rows?.length ? Object.keys(rows[0]) : [];

  return (
    <>
      <h2>{title}</h2>
      <p className="sub">{blurb}</p>

      <form className="bar" onSubmit={findById}>
        <input aria-label={`${item} ID`} placeholder={`${item} ID`} value={lookup} onChange={(e) => setLookup(e.target.value)} />
        <button className="btn" type="submit">Find {item}</button>
        <button className="btn ghost" type="button" onClick={load}>Reload list</button>
      </form>

      <div className="panel scroll">
        {error && <div className="msg err" role="alert">{error}</div>}
        {!error && rows === null && <div className="msg">Loading... {title.toLowerCase()}…</div>}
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
                  {columns.map((c) => <td key={c}>{show(r[c])}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {selected && (
        <dl className="panel detail" aria-label={`${item} details`}>
          {Object.entries(selected).map(([k, v]) => (
            <div key={k}>
              <dt>{label(k)}</dt>
              <dd>{show(v)}</dd>
            </div>
          ))}
        </dl>
      )}
    </>
  );
}