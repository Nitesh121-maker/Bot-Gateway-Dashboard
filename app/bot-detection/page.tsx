"use client"
import { useState, useEffect, useCallback } from "react"
import { Sidebar } from "@/components/sidebar"
import { Header } from "@/components/header"
import { TopIPsTable } from "@/components/dashboard/top-ips-table"
import { AttackCharts } from "@/components/dashboard/attack-charts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, Download, RefreshCw } from "lucide-react"
import { IPDetailModal } from "@/components/ip-detail-modal"
import { api, type Metrics, type BotSignature } from "@/lib/api"

export default function BotDetectionPage() {
  const [selectedIP, setSelectedIP]     = useState<string | null>(null)
  const [statusFilter, setStatusFilter] = useState("all")
  const [searchQuery, setSearchQuery]   = useState("")
  const [metrics, setMetrics]           = useState<Metrics | null>(null)
  const [botSigs, setBotSigs]           = useState<BotSignature[]>([])
  const [loading, setLoading]           = useState(true)

  const load = useCallback(async () => {
    try {
      const [m, s] = await Promise.all([api.metrics(), api.botSigs()])
      setMetrics(m)
      setBotSigs(s)
    } catch {}
    finally { setLoading(false) }
  }, [])

  useEffect(() => {
    load()
    const t = setInterval(load, 8000)
    return () => clearInterval(t)
  }, [load])

  // derive stats from real metrics
  const botsBlockedToday  = metrics?.blocked_requests ?? 0
  const activeBans        = metrics?.active_bans ?? 0
  const uniquePatterns    = botSigs.length
  const detectionAccuracy = metrics && metrics.total_requests > 0
    ? ((metrics.blocked_requests / metrics.total_requests) * 100).toFixed(1) + "%"
    : "—"

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <main className="pl-64 transition-all duration-300">
        <Header title="Bot Detection" description="Analyze suspicious traffic from live gateway data" />
        <div className="space-y-6 p-6">

          {/* Real stats — no more hardcoded 847 */}
          <div className="grid gap-4 md:grid-cols-4">
            {[
              { val: loading ? "—" : botsBlockedToday.toLocaleString(), label: "Requests Blocked Today",   color: "text-destructive" },
              { val: loading ? "—" : activeBans.toString(),             label: "Currently Banned IPs",     color: "text-warning" },
              { val: loading ? "—" : uniquePatterns.toString(),         label: "Bot Signatures Detected",  color: "text-primary" },
              { val: loading ? "—" : detectionAccuracy,                 label: "Block Rate",               color: "text-success" },
            ].map(({ val, label, color }) => (
              <Card key={label} className="bg-card border-border">
                <CardContent className="pt-6">
                  <div className={`text-2xl font-bold ${color}`}>{val}</div>
                  <p className="text-sm text-muted-foreground">{label}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Filters */}
          <Card className="bg-card border-border">
            <CardContent className="pt-6">
              <div className="flex flex-wrap items-center gap-4">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input placeholder="Search by IP address..." className="bg-secondary pl-9"
                    value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[180px] bg-secondary">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-border">
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="blocked">Blocked</SelectItem>
                    <SelectItem value="suspicious">Suspicious</SelectItem>
                    <SelectItem value="rate-limited">Rate Limited</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="outline" className="gap-2 bg-transparent" onClick={load}>
                  <RefreshCw className="h-4 w-4" />Refresh
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Attack Charts — already wired to real API */}
          <AttackCharts />

          {/* Detected Bot Signatures — REAL data from Redis botsig:* keys */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle>Detected Bot Signatures</CardTitle>
            </CardHeader>
            <CardContent>
              {botSigs.length === 0 && !loading && (
                <p className="text-center text-sm text-muted-foreground py-8">
                  No bot signatures detected yet. Signatures appear here as the gateway detects known bot user-agents.
                </p>
              )}
              <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                {botSigs.map(bot => (
                  <div key={bot.name}
                    className="flex items-center justify-between rounded-lg border border-border bg-secondary/50 p-3">
                    <div>
                      <p className="font-medium text-foreground">{bot.name}</p>
                      <p className="text-sm text-muted-foreground">{bot.hits.toLocaleString()} hits</p>
                    </div>
                    <Badge
                      variant={bot.status === "blocked" ? "destructive" : bot.status === "rate-limited" ? "outline" : "default"}
                      className={
                        bot.status === "rate-limited" ? "bg-warning text-warning-foreground" :
                        bot.status === "allowed" ? "bg-success text-success-foreground" : ""
                      }>
                      {bot.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Top Suspicious IPs — already wired */}
          <TopIPsTable limit={20} onViewIP={setSelectedIP} />
        </div>
      </main>
      <IPDetailModal ip={selectedIP} open={!!selectedIP} onClose={() => setSelectedIP(null)} />
    </div>
  )
}
