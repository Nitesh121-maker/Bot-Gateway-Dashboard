// lib/api.ts — Single source of truth for all backend API calls.
// Replaces lib/mock-data.ts everywhere in the dashboard.

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:9090"
const USER     = process.env.NEXT_PUBLIC_API_USER || "admin"
const PASS     = process.env.NEXT_PUBLIC_API_PASS || ""

function authHeader(): HeadersInit {
  const token = btoa(`${USER}:${PASS}`)
  return { Authorization: `Basic ${token}`, "Content-Type": "application/json" }
}
export interface LicenceInfo {
  plan: string; sites_used: number; sites_limit: number
  requests_today: number; requests_limit: number
  valid_until: string; licence_key: string; active: boolean
}
async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: { ...authHeader(), ...options?.headers },
    cache: "no-store",
  })
  if (!res.ok) throw new Error(`API ${path} → ${res.status}`)
  return res.json() as Promise<T>
}

// ── Types ─────────────────────────────────────────────────────────────────────
export interface Metrics {
  total_requests: number
  allowed_requests: number
  blocked_requests: number
  current_rps: number
  peak_rps: number
  unique_ips: number
  active_bans: number
  top_aggressive_ip: string
  uptime_seconds: number
}

export interface RPSPoint {
  time: string
  allowed: number
  blocked: number
}

export interface BannedIP {
  ip: string
  score: number
  ttl_remaining: string
  reason: string
}

export interface ThreatEntry {
  ip: string
  score: number
  status: "blocked" | "suspicious" | "rate-limited"
  last_seen: string
  reason: string
}

export interface RequestLog {
  id: string
  timestamp: string
  ip: string
  url: string
  status: number
  user_agent: string
  method: string
  blocked: boolean
  duration_ms: number
  reason?: string
}

export interface Alert {
  id: string
  type: "dos" | "spike" | "bot-cluster" | "brute-force"
  message: string
  severity: "low" | "medium" | "high" | "critical"
  ip?: string
  timestamp: string
  resolved: boolean
}

export interface AttackStats {
  attack_types: { type: string; value: number; color: string }[]
  top_urls: { url: string; hits: number }[]
}

export interface BotSignature {
  name: string
  hits: number
  status: "blocked" | "rate-limited" | "allowed"
}

export interface IPDetail {
  ip: string
  score: number
  is_banned: boolean
  ban_ttl_sec: number
  reasons: Record<string, string>
  behavior: any
  last_seen: string
}

export interface RateLimitSettings {
  requestsPerMinute: number
  blockDuration: number
  autoUnblock: boolean
  autoUnblockMinutes: number
  burstThreshold: number
  cooldownTime: number
}

export interface SecurityRule {
  id: string
  name: string
  description: string
  enabled: boolean
  threshold: number
  action: "block" | "rate-limit" | "log"
}
export interface SiteConfig { target_url:string; site_name:string }
// ── API Functions ─────────────────────────────────────────────────────────────
export const api = {
  metrics:    () => request<Metrics>("/api/metrics"),
  rps:        () => request<RPSPoint[]>("/api/rps"),
  banned:     () => request<BannedIP[]>("/api/banned"),
  threats:    () => request<ThreatEntry[]>("/api/threats"),
  logs:       (limit = 200) => request<RequestLog[]>(`/api/logs?limit=${limit}`),
  alerts:     () => request<Alert[]>("/api/alerts"),
  attackStats: () => request<AttackStats>("/api/attack-stats"),
  botSigs:    () => request<BotSignature[]>("/api/bot-sigs"),

  ipBan:    (ip: string, minutes?: number) =>
    request("/api/ip/ban?ip=" + encodeURIComponent(ip) + (minutes ? `&minutes=${minutes}` : ""), { method: "POST" }),
  ipUnban:  (ip: string) =>
    request("/api/ip/unban?ip=" + encodeURIComponent(ip), { method: "POST" }),
  ipDetail: (ip: string) =>
    request<IPDetail>("/api/ip/detail?ip=" + encodeURIComponent(ip)),

  resolveAlert: (id: string) =>
    request("/api/alerts", { method: "POST", body: JSON.stringify({ id }) }),

  getRateLimits:    () => request<RateLimitSettings>("/api/settings/rate-limits"),
  saveRateLimits:   (data: RateLimitSettings) =>
    request("/api/settings/rate-limits", { method: "POST", body: JSON.stringify(data) }),

  getRules:    () => request<SecurityRule[]>("/api/settings/rules"),
  saveRules:   (data: SecurityRule[]) =>
    request("/api/settings/rules", { method: "POST", body: JSON.stringify(data) }),

  getSuspiciousURLs:  () => request<string[]>("/api/settings/suspicious-urls"),
  saveSuspiciousURLs: (urls: string[]) =>
    request("/api/settings/suspicious-urls", { method: "POST", body: JSON.stringify(urls) }),

  getNotifications:  () => request("/api/settings/notifications"),
  saveNotifications: (data: any) =>
    request("/api/settings/notifications", { method: "POST", body: JSON.stringify(data) }),

  health: () => request<{ status: string; uptime: string }>("/health"),

  // Site config — user sets which website to protect
  getSiteConfig:  () => request<SiteConfig>("/api/site-config"),
  saveSiteConfig: (d:SiteConfig) => request("/api/site-config", {method:"POST", body:JSON.stringify(d)}),

  getLicence:    () => request<LicenceInfo>("/api/licence"),
  activateLicence:(key:string) =>
    request("/api/licence/activate", {method:"POST", body:JSON.stringify({key})}),
}
