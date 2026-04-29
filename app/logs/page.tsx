"use client"
import { useState, useEffect, useRef, useCallback } from "react"
import { Sidebar } from "@/components/sidebar"
import { Header } from "@/components/header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { api, type RequestLog } from "@/lib/api"
import { Search, Pause, Play, Trash2, Download } from "lucide-react"
import { cn } from "@/lib/utils"

function StatusBadge({ status, blocked }: { status: number; blocked: boolean }) {
  if (blocked) return <Badge variant="destructive" className="font-mono">BLOCKED</Badge>
  if (status >= 200 && status < 300) return <Badge className="bg-success text-success-foreground font-mono">{status}</Badge>
  if (status >= 300 && status < 400) return <Badge className="bg-primary text-primary-foreground font-mono">{status}</Badge>
  if (status >= 400 && status < 500) return <Badge className="bg-warning text-warning-foreground font-mono">{status}</Badge>
  return <Badge variant="destructive" className="font-mono">{status}</Badge>
}

const SUSPICIOUS_URLS = ["/wp-login.php","/xmlrpc.php","/admin","/.env","/.git","/phpmyadmin","/wp-admin"]

export default function LogsPage() {
  const [logs, setLogs] = useState<RequestLog[]>([])
  const [isPaused, setIsPaused] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [showBlockedOnly, setShowBlockedOnly] = useState(false)
  const logsEndRef = useRef<HTMLDivElement>(null)

  const load = useCallback(async () => {
    if (isPaused) return
    try {
      const data = await api.logs(500)
      setLogs(data)
    } catch {}
  }, [isPaused])

  useEffect(() => {
    load()
    const t = setInterval(load, 2000)
    return () => clearInterval(t)
  }, [load])

  useEffect(() => {
    if (!isPaused) logsEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [logs, isPaused])

  const filtered = logs.filter((log) => {
    if (searchQuery && !log.ip.includes(searchQuery) && !log.url.includes(searchQuery)) return false
    if (showBlockedOnly && !log.blocked) return false
    if (statusFilter === "blocked" && !log.blocked) return false
    if (statusFilter === "2xx" && (log.status < 200 || log.status >= 300)) return false
    if (statusFilter === "4xx" && (log.status < 400 || log.status >= 500)) return false
    return true
  })

  const exportCSV = () => {
    const csv = ["timestamp,ip,url,status,method,blocked,duration_ms",
      ...filtered.map(l => `${l.timestamp},${l.ip},${l.url},${l.status},${l.method},${l.blocked},${l.duration_ms}`)
    ].join("\n")
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv])); a.download = "logs.csv"; a.click()
  }

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <main className="pl-64 transition-all duration-300">
        <Header title="Traffic Logs" description="Real-time request stream from BotGateway" />
        <div className="space-y-4 p-6">
          <Card className="bg-card border-border">
            <CardContent className="pt-6">
              <div className="flex flex-wrap items-center gap-4">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input placeholder="Search by IP or URL..." className="bg-secondary pl-9" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[140px] bg-secondary"><SelectValue placeholder="Status" /></SelectTrigger>
                  <SelectContent className="bg-card border-border">
                    <SelectItem value="all">All</SelectItem>
                    <SelectItem value="blocked">Blocked</SelectItem>
                    <SelectItem value="2xx">2xx</SelectItem>
                    <SelectItem value="4xx">4xx</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant={isPaused ? "default" : "outline"} onClick={() => setIsPaused(!isPaused)} className="gap-2">
                  {isPaused ? <><Play className="h-4 w-4" />Resume</> : <><Pause className="h-4 w-4" />Pause</>}
                </Button>
                <Button variant="outline" onClick={() => setLogs([])} className="gap-2 bg-transparent"><Trash2 className="h-4 w-4" />Clear</Button>
                <Button variant="outline" onClick={exportCSV} className="gap-2 bg-transparent"><Download className="h-4 w-4" />Export</Button>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-6">
                <div className="flex items-center gap-2">
                  <Switch id="blocked" checked={showBlockedOnly} onCheckedChange={setShowBlockedOnly} />
                  <Label htmlFor="blocked" className="text-sm text-muted-foreground">Blocked Only</Label>
                </div>
                <div className="ml-auto text-sm text-muted-foreground">Showing {filtered.length} of {logs.length} logs</div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2">
                Live Request Stream {!isPaused && <span className="h-2 w-2 animate-pulse rounded-full bg-success" />}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[600px] overflow-y-auto rounded-lg border border-border bg-background font-mono text-xs">
                <div className="sticky top-0 z-10 grid grid-cols-[130px_130px_1fr_80px_80px_1fr] gap-2 border-b border-border bg-secondary/80 px-3 py-2 backdrop-blur">
                  <div className="text-muted-foreground">Timestamp</div>
                  <div className="text-muted-foreground">IP</div>
                  <div className="text-muted-foreground">URL</div>
                  <div className="text-muted-foreground">Status</div>
                  <div className="text-muted-foreground">ms</div>
                  <div className="text-muted-foreground">User Agent</div>
                </div>
                <div className="divide-y divide-border">
                  {filtered.map((log) => (
                    <div key={log.id} className={cn("grid grid-cols-[130px_130px_1fr_80px_80px_1fr] gap-2 px-3 py-2 transition-colors hover:bg-secondary/30", log.blocked && "bg-destructive/5")}>
                      <div className="text-muted-foreground">{new Date(log.timestamp).toLocaleTimeString()}</div>
                      <div>{log.ip}</div>
                      <div className={cn("truncate", SUSPICIOUS_URLS.some(u => log.url.includes(u)) ? "text-warning" : "")}>{log.url}</div>
                      <div><StatusBadge status={log.status} blocked={log.blocked} /></div>
                      <div className="text-muted-foreground">{log.duration_ms}ms</div>
                      <div className="truncate text-muted-foreground">{log.user_agent || "(empty)"}</div>
                    </div>
                  ))}
                  <div ref={logsEndRef} />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
