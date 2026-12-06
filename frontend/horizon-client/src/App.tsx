import { useState } from "react";
import Dashboard from "./Pages/Dashboard";
import Customer from "./Pages/Customer";
import Policy from "./Pages/Policy";
import Premium from "./Pages/Premium"
import "./index.css";

const NAV = [
  { key: "dashboard", name: "Dashboard" },
  { key: "customers", name: "Customers" },
  { key: "policies", name: "Policies" },
  { key: "premium", name: "Premium calculator" },
];

export default function App() {
  const [view, setView] = useState("dashboard");

  return (
    <div className="ins">
      <nav aria-label="Main">
        <h1>Horizon</h1>
        <p>Modernized COBOL project</p>
        {NAV.map((n) => (
          <button key={n.key} aria-current={view === n.key ? "page" : undefined} onClick={() => setView(n.key)}>
            {n.name}
          </button>
        ))}
      </nav>
      <main>
        {view === "dashboard" && <Dashboard onNavigate={setView} />}
        {view === "customers" && <Customer />}
        {view === "policies" && <Policy />}
        {view === "premium" && <Premium />}
      </main>
    </div>
  );
}