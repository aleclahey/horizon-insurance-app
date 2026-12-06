import { useState } from "react";
import { calculatePremium, label, show } from "../utils/api";

export default function Premium() {
  //Default test data, remove...
  const [form, setForm] = useState({ customerId: "", policyType: "AUTO", age: "35", coverageAmount: "100000" });
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (n) => (e) => setForm({ ...form, [n]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    setResult(null);
    try {
      const body = { policyType: form.policyType, age: parseInt(form.age), coverageAmount: Number(form.coverageAmount) };
      if (form.customerId.trim()) body.customerId = form.customerId.trim();
      setResult(await calculatePremium(body));
    } 
    catch (err) {
      setError(err.message);
    } 
    finally {
      setBusy(false);
    }
  };

  const headline = result && Object.entries(result).find(([k, v]) => /premium/i.test(k) && typeof v === "number");

  return (
    <>
      <h2>Premium calculator</h2>
      <p className="sub">Runs the quote through the PREMIUM program and returns the result.</p>

      <form className="panel form" onSubmit={submit}>
        <label>Customer ID (optional)
          <input value={form.customerId} onChange={set("customerId")} />
        </label>
        <label>Policy type
          <select value={form.policyType} onChange={set("policyType")}>
            <option value="AUTO">Auto</option>
            <option value="HOME">Home</option>
            <option value="LIFE">Life</option>
            <option value="HEALTH">Health</option>
          </select>
        </label>
        <label>Age
          <input type="number" min="18" max="110" required value={form.age} onChange={set("age")} />
        </label>
        <label>Coverage amount
          <input type="number" min="0" step="1000" required value={form.coverageAmount} onChange={set("coverageAmount")} />
        </label>
        <button className="btn" disabled={busy}>{busy ? "Calculating…" : "Calculate premium"}</button>
      </form>

      {error && <div className="panel msg err" style={{ marginTop: 16 }} role="alert">{error}</div>}

      {result && (
        <section className="panel result" aria-live="polite">
          {headline && (
            <>
              <div className="sub" style={{ margin: 0 }}>{label(headline[0])}</div>
              <div className="big">{headline[1].toLocaleString(undefined, { style: "currency", currency: "USD" })}</div>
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