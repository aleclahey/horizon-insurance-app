// API layer for modernization-api (Spring Boot wrapping the legacy COBOL programs).
// Adjust ENDPOINTS to match InsuranceController.java.

import { mockCustomers, mockPolicies, mockPremium } from "./mockData";

// ---- Types (match the backend DTOs) ----------------------------------
export interface Customer { id: string; name: string; city: string }
export interface Policy { id: string; customerId: string; basePremium: string; status: string }
export interface PremiumRequest { base: string; coverage: string; risk: string }
export interface PremiumResponse { premium: string }

export const STATUSES = ["ACTIVE", "CANCELLED", "LAPSED", "PENDING"] as const;

// ---- Config -----------------------------------------------------------
// VITE_USE_MOCK=true runs against built-in test data instead of the backend.
export const USE_MOCK = true;
const API_BASE: string = import.meta.env.VITE_API_BASE ?? "/api";

export const ENDPOINTS = {
  customers: `${API_BASE}/customers`,
  policies: `${API_BASE}/policies`,
  premium: `${API_BASE}/premium`,
} as const;

// ---- Helpers ----------------------------------------------------------
const delay = <T,>(value: T, ms = 350) => new Promise<T>((res) => setTimeout(() => res(value), ms));

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      ...init,
      headers: { "Content-Type": "application/json", Accept: "application/json" },
    });
  } catch {
    throw new Error("Cannot reach the API. Is Spring Boot running on port 8080?");
  }
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new Error(body?.error ?? `Request failed (${res.status})`);
  return body as T;
}

// Accepts a plain array or a Spring Page ({ content: [...] }).
const toList = <T,>(data: unknown): T[] =>
  Array.isArray(data) ? data : (data as { content?: T[] })?.content ?? [];

function findById<T extends { id: string }>(list: T[], id: string, noun: string): T {
  const hit = list.find((r) => r.id.toLowerCase() === id.toLowerCase());
  if (!hit) throw new Error(`No ${noun} with id ${id}`);
  return hit;
}

// ---- Calls ------------------------------------------------------------
export const getCustomers = async (): Promise<Customer[]> =>
  USE_MOCK ? delay(mockCustomers) : toList<Customer>(await request(ENDPOINTS.customers));

export const getCustomer = (id: string): Promise<Customer> =>
  USE_MOCK
    ? delay(null).then(() => findById(mockCustomers, id, "customer"))
    : request<Customer>(`${ENDPOINTS.customers}/${encodeURIComponent(id)}`);

export const getPolicies = async (): Promise<Policy[]> =>
  USE_MOCK ? delay(mockPolicies) : toList<Policy>(await request(ENDPOINTS.policies));

export const getPolicy = (id: string): Promise<Policy> =>
  USE_MOCK
    ? delay(null).then(() => findById(mockPolicies, id, "policy"))
    : request<Policy>(`${ENDPOINTS.policies}/${encodeURIComponent(id)}`);

export const calculatePremium = (body: PremiumRequest): Promise<PremiumResponse> =>
  USE_MOCK
    ? delay(mockPremium(body))
    : request<PremiumResponse>(ENDPOINTS.premium, { method: "POST", body: JSON.stringify(body) });

// Grouped form, if you prefer api.customer(id) style
export const api = { customer: getCustomer, policy: getPolicy, customers: getCustomers, policies: getPolicies, premium: calculatePremium };

// ---- Display helpers --------------------------------------------------
export const label = (key: string) =>
  key.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/[_-]+/g, " ").replace(/^./, (c) => c.toUpperCase());

export const show = (v: unknown) =>
  v === null || v === undefined ? "–" : typeof v === "object" ? JSON.stringify(v) : String(v);