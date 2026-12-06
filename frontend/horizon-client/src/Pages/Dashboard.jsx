import { useEffect, useMemo, useState } from "react";
import { getCustomers, getPolicies, label } from "../../utils/api";
import { statusClass } from "../StatusBadge";
import PieChart from "../PieChart";
import Loading from "../Loader";
import LineChart from "../LineChart";
import { findNumberField, findCategoryField, groupCounts, histogram, sum, money } from "../../utils/stats";

const POLICY_GROUP = null;
const CUSTOMER_GROUP = null;
const PREMIUM_FIELD = null;
const COVERAGE_FIELD = null;

function BarList({ title, data }) {
  const max = Math.max(...data.map((d) => d.count), 1);
  return (
    <section className="panel chart" aria-label={title}>
      <h3>{title}</h3>
      <ul className="hbars">
        {data.map((d) => (
          <li key={d.name} className={statusClass(d.name)}>
            <span className="hname" title={d.name}>{d.name}</span>
            <span className="htrack"><span className="hfill" style={{ width: `${(d.count / max) * 100}%` }} /></span>
            <span className="hval">{d.count}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function Dashboard({ onNavigate }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getCustomers(), getPolicies()])
      .then(([customers, policies]) => setData({ customers, policies }))
      .catch((e) => setError(e.message));
  }, []);

  const stats = useMemo(() => {
    if (!data) return null;

    const { customers, policies } = data;
    const premiumKey = PREMIUM_FIELD ?? findNumberField(policies, /premium/i);
    const coverageKey = COVERAGE_FIELD ?? findNumberField(policies, /coverage|insured|amount|limit/i);
    const policyGroup = POLICY_GROUP ?? findCategoryField(policies, /type|status|plan|product|category/i);
    const customerGroup = CUSTOMER_GROUP ?? findCategoryField(customers, /status|state|region|segment|type|city/i);

    return {
      customers: customers.length,
      policies: policies.length,
      premiumKey,
      coverageKey,
      totalPremium: premiumKey ? sum(policies, premiumKey) : null,
      avgPremium: premiumKey && policies.length ? sum(policies, premiumKey) / policies.length : null,
      totalCoverage: coverageKey ? sum(policies, coverageKey) : null,
      policyGroup,
      customerGroup,
      byPolicy: policyGroup ? groupCounts(policies, policyGroup) : [],
      byCustomer: customerGroup ? groupCounts(customers, customerGroup) : [],
      premiumHist: premiumKey ? histogram(policies, premiumKey) : [],
      perCustomer: customers.length ? (policies.length / customers.length).toFixed(1) : null,
    };
  }, [data]);

  const tiles = stats && [
    { name: "Customers", value: stats.customers },
    { name: "Policies", value: stats.policies },
    stats.perCustomer && { name: "Policies per customer", value: stats.perCustomer },
    stats.totalPremium != null && { name: `Total ${label(stats.premiumKey).toLowerCase()}`, value: money(stats.totalPremium) },
    stats.avgPremium != null && { name: "Average per policy", value: money(stats.avgPremium) },
    stats.totalCoverage != null && { name: `Total ${label(stats.coverageKey).toLowerCase()}`, value: money(stats.totalCoverage) },
  ].filter(Boolean);

  return (
    <>
      <h2>Dashboard</h2>
      <p className="sub">Live figures from the COBOL data behind the API.</p>

      {error && <div className="panel msg err" role="alert">Could not reach the API: {error}</div>}
      {!error && !stats && <Loading fullscreen message="Loading dashboard…" />}

      {stats && (
        <>
          <div className="tiles">
            {tiles.map((t) => (
              <div key={t.name} className="panel tile">
                <div className="sub" style={{ margin: 0 }}>{t.name}</div>
                <div className="tval">{t.value}</div>
              </div>
            ))}
          </div>

          <div className="charts">
            {stats.byPolicy.length > 0 && <PieChart title={`Policies by ${label(stats.policyGroup).toLowerCase()}`} data={stats.byPolicy} centerLabel="policies" />}
            {stats.byCustomer.length > 0 && <BarList title={`Customers by ${label(stats.customerGroup).toLowerCase()}`} data={stats.byCustomer} />}
            {stats.premiumHist.length > 0 && (
              <LineChart
                title={`${label(stats.premiumKey)} distribution`}
                data={stats.premiumHist}
                note={`Number of policies by ${label(stats.premiumKey).toLowerCase()}, starting at the value shown.`}
              />
            )}
          </div>

          {!stats.byPolicy.length && !stats.byCustomer.length && !stats.premiumHist.length && (
            <p className="note">No fields suitable for charts were found. Set the field names at the top of Dashboard.jsx to chart specific columns.</p>
          )}

          <div className="bar" style={{ marginTop: 24 }}>
            <button className="btn ghost" onClick={() => onNavigate("customers")}>View customers</button>
            <button className="btn ghost" onClick={() => onNavigate("policies")}>View policies</button>
            <button className="btn" onClick={() => onNavigate("premium")}>Quote a premium</button>
          </div>
          
        </>
      )}
    </>
  );
}