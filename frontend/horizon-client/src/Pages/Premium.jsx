import { useState } from "react";
import { calculatePremium, label, show } from "../../utils/api";
import { toNum } from "../../utils/stats";

export default function Premium() {
  
  const [form, setForm] = useState({ base: "1000", coverage: "100000", risk: "LOW" });
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    setResult(null);
    try {
      setResult(await calculatePremium({ base: form.base.trim(), coverage: form.coverage.trim(), risk: form.risk.trim() }));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const premium = result ? toNum(result.premium) : null;

  return (
    <>
      <h2>Premium calculator</h2>
      <p className="sub">Runs the quote through the PREMIUM program and returns the result.</p>

      <form className="panel form" onSubmit={submit}>
        <label>Base premium
          <input type="number" min="0" step="0.01" required value={form.base} onChange={set("base")} />
        </label>
        <label>Coverage
          <input type="number" min="0" step="1000" required value={form.coverage} onChange={set("coverage")} />
        </label>
        <label>Risk
          <input required list="risk-options" value={form.risk} onChange={set("risk")} />
          <datalist id="risk-options">
            <option value="LOW" />
            <option value="MEDIUM" />
            <option value="HIGH" />
          </datalist>
        </label>
        <button className="btn" disabled={busy}>{busy ? "Calculating…" : "Calculate premium"}</button>
      </form>

      {error && <div className="panel msg err" style={{ marginTop: 16 }} role="alert">{error}</div>}

      {result && (
        <section className="panel result" aria-live="polite">
          {premium !== null && (
            <>
              <div className="sub" style={{ margin: 0 }}>Premium</div>
              <div className="big">{premium.toLocaleString(undefined, { style: "currency", currency: "USD" })}</div>
            </>
          )}
          <dl className="detail flat">
            {Object.entries(result).map(([k, v]) => (
              <div key={k}><dt>{label(k)}</dt><dd>{show(v)}</dd></div>
            ))}
          </dl>
        </section>
      )}
    </>
  );
}