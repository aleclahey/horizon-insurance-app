export interface Customer { id: string; name: string; city: string }
export interface Policy { id: string; customerId: string; basePremium: string; status: string }
export interface PremiumRequest { base: string; coverage: string; risk: string }
export interface PremiumResponse { premium: string }

export const STATUSES = ['ACTIVE', 'CANCELLED', 'LAPSED', 'PENDING'] as const

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response
  try {
    res = await fetch(path, {
      ...init,
      headers: { 'Content-Type': 'application/json' },
    })
  } catch {
    throw new Error('Cannot reach the API. Is Spring Boot running on port 8080?')
  }
  const body = await res.json().catch(() => null)
  if (!res.ok) throw new Error(body?.error ?? `Request failed (${res.status})`)
  return body as T
}

export const api = {
  customer: (id: string) => request<Customer>(`/api/customers/${encodeURIComponent(id)}`),
  policy: (id: string) => request<Policy>(`/api/policies/${encodeURIComponent(id)}`),
}


export type ApiRecord = Record<string, unknown>;


const API_BASE: string = import.meta.env.VITE_API_BASE ?? "/api";

export const ENDPOINTS = {
  customers: `${API_BASE}/customers`,
  policies: `${API_BASE}/policies`,
  premium: `${API_BASE}/premium`,
} as const;


const toList = (data: unknown): ApiRecord[] => Array.isArray(data) ? data : (data as { content?: ApiRecord[] })?.content ?? [data as ApiRecord];

export const getCustomers = async () => toList(await request(ENDPOINTS.customers));
export const getCustomer = (id: string) => request<ApiRecord>(`${ENDPOINTS.customers}/${encodeURIComponent(id)}`);
export const getPolicies = async () => toList(await request(ENDPOINTS.policies));
export const getPolicy = (id: string) => request<ApiRecord>(`${ENDPOINTS.policies}/${encodeURIComponent(id)}`);
export const calculatePremium = (body: PremiumRequest) => request<ApiRecord>(ENDPOINTS.premium, { method: "POST", body: JSON.stringify(body) });

export const label = (key: string) => key.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/[_-]+/g, " ").replace(/^./, (c) => c.toUpperCase());

export const show = (v: unknown) => v === null || v === undefined ? "–" : typeof v === "object" ? JSON.stringify(v) : String(v);
