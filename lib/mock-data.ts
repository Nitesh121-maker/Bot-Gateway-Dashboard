// Mock data generators for the security dashboard

export interface RequestLog {
  id: string
  timestamp: Date
  ip: string
  url: string
  status: number
  userAgent: string
  country: string
  blocked: boolean
  reason?: string
}

export interface SuspiciousIP {
  ip: string
  totalHits: number
  lastSeen: Date
  country: string
  status: "blocked" | "allowed" | "rate-limited"
  reason: string
  asn: string
  isp: string
}

export interface Alert {
  id: string
  type: "dos" | "spike" | "bot-cluster" | "brute-force"
  message: string
  timestamp: Date
  severity: "low" | "medium" | "high" | "critical"
  ip?: string
  resolved: boolean
}

export interface MetricsData {
  totalRequests: number
  allowedRequests: number
  blockedRequests: number
  currentRPS: number
  peakRPS: number
  uniqueIPs: number
  topAggressiveIP: string
}

const ips = [
  "192.168.1.45",
  "10.0.0.123",
  "172.16.0.89",
  "203.45.67.89",
  "45.123.45.67",
  "89.234.56.78",
  "156.78.90.12",
  "34.56.78.90",
  "78.90.12.34",
  "123.45.67.89",
]

const countries = ["US", "CN", "RU", "DE", "BR", "IN", "GB", "FR", "JP", "KR"]

const userAgents = [
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
  "curl/7.64.1",
  "python-requests/2.25.1",
  "Go-http-client/1.1",
  "Googlebot/2.1",
  "AhrefsBot/7.0",
  "",
  "Apache-HttpClient/4.5.13",
  "Wget/1.21",
]

const urls = [
  "/api/login",
  "/api/users",
  "/wp-login.php",
  "/xmlrpc.php",
  "/admin",
  "/admin/config.php",
  "/.env",
  "/api/data",
  "/",
  "/products",
  "/checkout",
  "/api/checkout",
  "/.git/config",
  "/phpmyadmin",
  "/wp-admin",
]

const reasons = [
  "Rate-limit exceeded",
  "Aggressive hits",
  "Suspicious URL pattern",
  "DoS pattern detected",
  "Empty user-agent",
  "Known bot signature",
  "Brute-force attempt",
  "404 flood",
]

const isps = [
  "Amazon AWS",
  "Google Cloud",
  "DigitalOcean",
  "OVH SAS",
  "Hetzner Online",
  "Linode",
  "Cloudflare",
  "Microsoft Azure",
]

const asns = ["AS16509", "AS15169", "AS14061", "AS16276", "AS24940", "AS63949", "AS13335", "AS8075"]

export function generateRandomIP(): string {
  return `${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`
}

export function generateRequestLog(): RequestLog {
  const blocked = Math.random() > 0.85
  const status = blocked
    ? Math.random() > 0.5
      ? 403
      : 429
    : [200, 200, 200, 200, 404, 301][Math.floor(Math.random() * 6)]

  return {
    id: Math.random().toString(36).substr(2, 9),
    timestamp: new Date(),
    ip: ips[Math.floor(Math.random() * ips.length)],
    url: urls[Math.floor(Math.random() * urls.length)],
    status,
    userAgent: userAgents[Math.floor(Math.random() * userAgents.length)],
    country: countries[Math.floor(Math.random() * countries.length)],
    blocked,
    reason: blocked ? reasons[Math.floor(Math.random() * reasons.length)] : undefined,
  }
}

export function generateSuspiciousIPs(count: number): SuspiciousIP[] {
  return Array.from({ length: count }, (_, i) => ({
    ip: ips[i % ips.length] || generateRandomIP(),
    totalHits: Math.floor(Math.random() * 10000) + 500,
    lastSeen: new Date(Date.now() - Math.random() * 3600000),
    country: countries[Math.floor(Math.random() * countries.length)],
    status: ["blocked", "allowed", "rate-limited"][Math.floor(Math.random() * 3)] as SuspiciousIP["status"],
    reason: reasons[Math.floor(Math.random() * reasons.length)],
    asn: asns[Math.floor(Math.random() * asns.length)],
    isp: isps[Math.floor(Math.random() * isps.length)],
  }))
}

export function generateAlerts(): Alert[] {
  return [
    {
      id: "1",
      type: "dos",
      message: "DoS attack detected from 203.45.67.89",
      timestamp: new Date(Date.now() - 300000),
      severity: "critical",
      ip: "203.45.67.89",
      resolved: false,
    },
    {
      id: "2",
      type: "spike",
      message: "Sudden RPS spike detected - 500% increase",
      timestamp: new Date(Date.now() - 600000),
      severity: "high",
      resolved: false,
    },
    {
      id: "3",
      type: "bot-cluster",
      message: "New bot cluster identified - 15 IPs from AS16509",
      timestamp: new Date(Date.now() - 900000),
      severity: "medium",
      resolved: true,
    },
    {
      id: "4",
      type: "brute-force",
      message: "Brute-force pattern on /api/login",
      timestamp: new Date(Date.now() - 1200000),
      severity: "high",
      ip: "45.123.45.67",
      resolved: false,
    },
  ]
}

export function generateMetrics(): MetricsData {
  return {
    totalRequests: Math.floor(Math.random() * 50000) + 100000,
    allowedRequests: Math.floor(Math.random() * 40000) + 80000,
    blockedRequests: Math.floor(Math.random() * 10000) + 5000,
    currentRPS: Math.floor(Math.random() * 500) + 200,
    peakRPS: Math.floor(Math.random() * 800) + 600,
    uniqueIPs: Math.floor(Math.random() * 5000) + 2000,
    topAggressiveIP: ips[Math.floor(Math.random() * ips.length)],
  }
}

export function generateRPSData(points = 60): { time: string; allowed: number; blocked: number }[] {
  return Array.from({ length: points }, (_, i) => {
    const time = new Date(Date.now() - (points - i) * 2000)
    return {
      time: time.toLocaleTimeString(),
      allowed: Math.floor(Math.random() * 400) + 150,
      blocked: Math.floor(Math.random() * 80) + 20,
    }
  })
}

export function generateAttackData() {
  return {
    topUrls: [
      { url: "/wp-login.php", hits: 4532 },
      { url: "/xmlrpc.php", hits: 3821 },
      { url: "/admin", hits: 2943 },
      { url: "/.env", hits: 2156 },
      { url: "/phpmyadmin", hits: 1834 },
      { url: "/.git/config", hits: 1523 },
      { url: "/api/login", hits: 1245 },
      { url: "/wp-admin", hits: 987 },
    ],
    attackTypes: [
      { type: "Rate Limit", value: 35, color: "#3b82f6" },
      { type: "Repeated 404", value: 25, color: "#ef4444" },
      { type: "High RPS", value: 20, color: "#f59e0b" },
      { type: "Unknown UA", value: 12, color: "#8b5cf6" },
      { type: "DoS Pattern", value: 8, color: "#22c55e" },
    ],
  }
}

export function generateIPHistory(hours = 24): { hour: number; hits: number }[] {
  return Array.from({ length: hours }, (_, i) => ({
    hour: i,
    hits: Math.floor(Math.random() * 500) + 50,
  }))
}
