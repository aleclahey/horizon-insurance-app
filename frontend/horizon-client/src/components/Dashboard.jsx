import { useEffect, useState } from "react";
import { getCustomers, getPolicies } from "../utils/api";

// Overview: record counts from the API, plus shortcuts to each screen.
export default function Dashboard({ onNavigate }) {
  const [stats, setStats] = useState({ customers: null, policies: null });
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getCustomers(), getPolicies()])
      .then(([c, p]) => setStats({ customers: c.length, policies: p.length }))
      .catch((e) => setError(e.message));
  }, []);

  const cards = [
    { key: "customers", title: "Customers", count: stats.customers, action: "View customers" },
    { key: "policies", title: "Policies", count: stats.policies, action: "View policies" },
  ];

  return (
    <>
      <h2>Dashboard</h2>
      <p className="sub">Live counts from the COBOL data behind the API.</p>

      {error && <div className="panel msg err" role="alert">Could not reach the API: {error}</div>}

      <div className="cards">
        {cards.map((c) => (
          <section key={c.key} className="panel card">
            <div className="sub" style={{ margin: 0 }}>{c.title}</div>
            <div className="big">{c.count ?? "–"}</div>
            <button className="btn ghost" onClick={() => onNavigate(c.key)}>{c.action}</button>
          </section>
        ))}
        <section className="panel card">
          <div className="sub" style={{ margin: 0 }}>Quote a premium</div>
          <p style={{ margin: "8px 0 14px", fontSize: 14 }}>Price a new policy using the PREMIUM program.</p>
          <button className="btn" onClick={() => onNavigate("premium")}>Open calculator</button>
        </section>
      </div>
    </>
  );
}