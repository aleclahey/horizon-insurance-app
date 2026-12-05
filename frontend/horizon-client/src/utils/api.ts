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
