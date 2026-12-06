// Fake data for developing the UI without the Spring Boot backend.
// Enabled by VITE_USE_MOCK=true (see .env.development). Deterministic, so every reload matches.

import type { Customer, Policy, PremiumRequest, PremiumResponse } from "./api";

const first = ["Ava", "Liam", "Noah", "Emma", "Olivia", "Mason", "Sophia", "Lucas", "Mia", "Ethan", "Amelia", "Logan"];
const last = ["Tremblay", "Patel", "Nguyen", "Smith", "Roy", "Chen", "Singh", "Martin", "Brown", "Lee", "Gagnon", "Wilson"];
const cities = ["Toronto", "London", "Ottawa", "Montreal", "Vancouver", "Calgary", "Windsor"];

export const mockCustomers: Customer[] = Array.from({ length: 24 }, (_, i) => ({
  id: `C${1001 + i}`,
  name: `${first[i % first.length]} ${last[(i * 5) % last.length]}`,
  city: cities[(i * 3) % cities.length],
}));

// Weighted so most policies are ACTIVE
const statusPool = ["ACTIVE", "ACTIVE", "ACTIVE", "ACTIVE", "PENDING", "CANCELLED", "LAPSED", "ACTIVE", "ACTIVE", "PENDING"];

export const mockPolicies: Policy[] = Array.from({ length: 40 }, (_, i) => ({
  id: `P${2001 + i}`,
  customerId: mockCustomers[(i * 5) % mockCustomers.length].id,
  basePremium: (400 + ((i * 337) % 2600) + (i % 4) * 0.5).toFixed(2),
  status: statusPool[(i * 3) % statusPool.length],
}));

// Placeholder for PREMIUM.cbl. `risk` may be numeric ("1.25") or a label (LOW/MEDIUM/HIGH).
export function mockPremium({ base, coverage, risk }: PremiumRequest): PremiumResponse {
  const labels: Record<string, number> = { LOW: 1, MEDIUM: 1.25, HIGH: 1.5 };
  const factor = labels[risk.toUpperCase()] ?? (Number(risk) || 1);
  const premium = Number(base) * factor * (1 + Number(coverage) / 1_000_000);
  return { premium: premium.toFixed(2) };
}