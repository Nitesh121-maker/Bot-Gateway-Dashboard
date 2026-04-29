"use client"
import { useState, useEffect, useCallback } from "react"
import { Sidebar } from "@/components/sidebar"
import { Header } from "@/components/header"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { IPDetailModal } from "@/components/ip-detail-modal"
import { api, type ThreatEntry } from "@/lib/api"
import { useToast } from "@/hooks/use-toast"
import { Search, Download, Lock, Unlock, Eye, MoreHorizontal, Globe, Server, Shield, AlertTriangle, RefreshCw } from "lucide-react"

function StatusBadge({ status }: { status: string }) {
  if (status === "blocked")      return <Badge variant="destructive">Blocked</Badge>
  if (status === "rate-limited") return <Badge className="bg-warning text-warning-foreground">Rate Limited</Badge>
  return <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200">Suspicious</Badge>
}

function exportCSV(data: ThreatEntry[]) {
  const rows = ["ip,score,status,last_seen,reason",
    ...data.map(d => `${d.ip},${d.score},${d.status},${d.last_seen},"${d.reason}"`)
  ].join("\n")
  const a = document.createElement("a")
  a.href = URL.createObjectURL(new Blob([rows], { type: "text/csv" }))
  a.download = "ip-intelligence.csv"
  a.click()
}

export default function IPIntelligencePage() {
  const [threats, setThreats]       = useState<ThreatEntry[]>([])
  const [loading, setLoading]       = useState(true)
  const [selectedIP, setSelectedIP] = useState<string | null>(null)
  const [search, setSearch]         = useState("")
  const [statusFilter, setStatus]   = useState("all")
  const { toast } = useToast()

  const load = useCallback(async () => {
    try {
      const data = await api.threats()
      setThreats(data)
    } catch { /* silent */ }
    finally { setLoading(false) }
  }, [])

  useEffect(() => {
    load()
    const t = setInterval(load, 8000)
    return () => clearInterval(t)
  }, [load])

  const handleBan = async (ip: string) => {
    await api.ipBan(ip, 60)
    toast({ title: "IP Banned", description: `${ip} banned for 60 minutes` })
    load()
  }
  const handleUnban = async (ip: string) => {
    await api.ipUnban(ip)
    toast({ title: "IP Unbanned", description: ip })
    load()
  }

  const filtered = threats.filter(t => {
    if (search && !t.ip.includes(search) && !t.reason.toLowerCase().includes(search.toLowerCase())) return false
    if (statusFilter !== "all" && t.status !== statusFilter) return false
    return true
  })

  const blocked       = threats.filter(t => t.status === "blocked").length
  const suspicious    = threats.filter(t => t.status === "suspicious").length
  const rateLimited   = threats.filter(t => t.status === "rate-limited").length

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <main className="pl-64 transition-all duration-300">
        <Header title="IP Intelligence" description="Real-time threat tracking from Redis — all data is live" />
        <div className="space-y-6 p-6">

          {/* Stats */}
          <div className="grid gap-4 md:grid-cols-4">
            {[
              { label: "Total Tracked",  val: threats.length, icon: Globe,         color: "text-primary" },
              { label: "Blocked",        val: blocked,         icon: Shield,        color: "text-destructive" },
              { label: "Suspicious",     val: suspicious,      icon: AlertTriangle, color: "text-warning" },
              { label: "Rate Limited",   val: rateLimited,     icon: Server,        color: "text-warning" },
            ].map(({ label, val, icon: Icon, color }) => (
              <Card key={label} className="bg-card border-border">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">{label}</p>
                      <p className={`text-2xl font-bold ${color}`}>{loading ? "—" : val}</p>
                    </div>
                    <Icon className={`h-8 w-8 ${color}`} />
                  </div>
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
                  <Input placeholder="Search IP or reason..." className="bg-secondary pl-9"
                    value={search} onChange={e => setSearch(e.target.value)} />
                </div>
                <Select value={statusFilter} onValueChange={setStatus}>
                  <SelectTrigger className="w-[160px] bg-secondary"><SelectValue placeholder="Status" /></SelectTrigger>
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
                <Button variant="outline" className="gap-2 bg-transparent" onClick={() => exportCSV(filtered)}>
                  <Download className="h-4 w-4" />Export CSV
                </Button>
              </div>
              <div className="mt-3 text-sm text-muted-foreground">
                Showing {filtered.length} of {threats.length} IPs — auto-refreshes every 8 seconds
              </div>
            </CardContent>
          </Card>

          {/* IP Table — tabbed */}
          <Tabs defaultValue="all">
            <TabsList className="bg-secondary">
              <TabsTrigger value="all">All ({threats.length})</TabsTrigger>
              <TabsTrigger value="blocked">Blocked ({blocked})</TabsTrigger>
              <TabsTrigger value="suspicious">Suspicious ({suspicious})</TabsTrigger>
              <TabsTrigger value="rate-limited">Rate Limited ({rateLimited})</TabsTrigger>
            </TabsList>
            {["all","blocked","suspicious","rate-limited"].map(tab => (
              <TabsContent key={tab} value={tab} className="mt-4">
                <IPTable
                  ips={tab === "all" ? filtered : filtered.filter(t => t.status === tab)}
                  onBan={handleBan} onUnban={handleUnban} onView={setSelectedIP}
                />
              </TabsContent>
            ))}
          </Tabs>
        </div>
      </main>
      <IPDetailModal ip={selectedIP} open={!!selectedIP} onClose={() => setSelectedIP(null)} />
    </div>
  )
}

function IPTable({ ips, onBan, onUnban, onView }: {
  ips: ThreatEntry[]
  onBan: (ip: string) => void
  onUnban: (ip: string) => void
  onView: (ip: string) => void
}) {
  if (ips.length === 0) {
    return (
      <Card className="bg-card border-border">
        <CardContent className="pt-10 pb-10 text-center text-sm text-muted-foreground">
          No IPs in this category yet. Threats appear here as the gateway detects them.
        </CardContent>
      </Card>
    )
  }
  return (
    <Card className="bg-card border-border">
      <CardContent className="pt-6">
        <Table>
          <TableHeader>
            <TableRow className="border-border">
              <TableHead className="text-muted-foreground">IP Address</TableHead>
              <TableHead className="text-muted-foreground">Threat Score</TableHead>
              <TableHead className="text-muted-foreground">Last Seen</TableHead>
              <TableHead className="text-muted-foreground">Status</TableHead>
              <TableHead className="text-muted-foreground">Reason</TableHead>
              <TableHead className="text-muted-foreground text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {ips.map(ip => (
              <TableRow key={ip.ip} className="border-border hover:bg-secondary/50">
                <TableCell className="font-mono text-sm">{ip.ip}</TableCell>
                <TableCell>
                  <span className={`font-bold text-sm ${ip.score >= 100 ? "text-destructive" : ip.score >= 20 ? "text-warning" : "text-muted-foreground"}`}>
                    {ip.score}
                  </span>
                </TableCell>
                <TableCell className="text-muted-foreground text-sm">{ip.last_seen || "—"}</TableCell>
                <TableCell><StatusBadge status={ip.status} /></TableCell>
                <TableCell className="text-sm text-muted-foreground max-w-[180px] truncate">{ip.reason || "—"}</TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="bg-card border-border">
                      <DropdownMenuItem onClick={() => onView(ip.ip)}>
                        <Eye className="mr-2 h-4 w-4" />View Details
                      </DropdownMenuItem>
                      <DropdownMenuSeparator className="bg-border" />
                      <DropdownMenuItem onClick={() => onBan(ip.ip)} className="text-destructive focus:text-destructive">
                        <Lock className="mr-2 h-4 w-4" />Ban IP (60 min)
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => onUnban(ip.ip)} className="text-success focus:text-success">
                        <Unlock className="mr-2 h-4 w-4" />Unban IP
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
