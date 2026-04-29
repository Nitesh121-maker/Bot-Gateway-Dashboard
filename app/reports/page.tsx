"use client"
import { useState, useEffect, useCallback } from "react"
import { Sidebar } from "@/components/sidebar"
import { Header } from "@/components/header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { api, type Metrics, type AttackStats, type ThreatEntry, type Alert } from "@/lib/api"
import {
  Area, AreaChart, Bar, BarChart, ResponsiveContainer,
  XAxis, YAxis, Tooltip, Cell, PieChart, Pie,
} from "recharts"
import {
  FileText, Download, FileJson, FileSpreadsheet,
  Printer, Clock, Shield, Activity, TrendingUp, RefreshCw,
} from "lucide-react"

export default function ReportsPage() {
  const [selectedReport, setSelectedReport] = useState("overview")
  const [exportFormat, setExportFormat]     = useState("csv")
  const [includeSections, setIncludeSections] = useState({
    summary: true, trafficChart: true, attackAnalysis: true, ipList: true, alertHistory: true,
  })

  // Real data from API
  const [metrics, setMetrics]         = useState<Metrics | null>(null)
  const [attackStats, setAttackStats] = useState<AttackStats | null>(null)
  const [threats, setThreats]         = useState<ThreatEntry[]>([])
  const [alerts, setAlerts]           = useState<Alert[]>([])
  const [rpsData, setRpsData]         = useState<any[]>([])
  const [loading, setLoading]         = useState(true)

  const load = useCallback(async () => {
    try {
      const [m, a, t, al, rps] = await Promise.all([
        api.metrics(), api.attackStats(), api.threats(), api.alerts(), api.rps()
      ])
      setMetrics(m); setAttackStats(a); setThreats(t); setAlerts(al); setRpsData(rps)
    } catch {}
    finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  // Export functions using real data
  const handleExport = () => {
    if (exportFormat === "json") {
      const data = { metrics, attackStats, threats: threats.slice(0, 50), alerts }
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob)
      a.download = `botgateway-report-${new Date().toISOString().split("T")[0]}.json`; a.click()
    } else if (exportFormat === "csv") {
      const rows = [
        "ip,score,status,last_seen,reason",
        ...threats.map(t => `${t.ip},${t.score},${t.status},${t.last_seen},"${t.reason}"`)
      ].join("\n")
      const blob = new Blob([rows], { type: "text/csv" })
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob)
      a.download = `botgateway-threats-${new Date().toISOString().split("T")[0]}.csv`; a.click()
    } else {
      // PDF: open print dialog
      window.print()
    }
  }

  const topThreats = threats.slice(0, 5)
  const recentAlerts = alerts.filter(a => !a.resolved).slice(0, 5)
  const attackTypes = attackStats?.attack_types?.filter(t => t.value > 0) ?? []
  const topURLs = attackStats?.top_urls?.slice(0, 5) ?? []

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <main className="pl-64 transition-all duration-300">
        <Header title="Reports" description="Generate and export security reports from live data" />
        <div className="space-y-6 p-6">
          <div className="grid gap-6 lg:grid-cols-3">

            {/* Report builder */}
            <Card className="bg-card border-border lg:col-span-1">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />Report Builder
                </CardTitle>
                <CardDescription>Configure your report</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">

                <div className="space-y-2">
                  <Label>Report Type</Label>
                  <Select value={selectedReport} onValueChange={setSelectedReport}>
                    <SelectTrigger className="bg-secondary"><SelectValue /></SelectTrigger>
                    <SelectContent className="bg-card border-border">
                      <SelectItem value="overview">Security Overview</SelectItem>
                      <SelectItem value="attacks">Attack Summary</SelectItem>
                      <SelectItem value="ips">IP Intelligence</SelectItem>
                      <SelectItem value="alerts">Alert History</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Include Sections</Label>
                  {Object.entries(includeSections).map(([key, val]) => {
                    const labels: Record<string,string> = {
                      summary:"Executive Summary", trafficChart:"Traffic Chart",
                      attackAnalysis:"Attack Analysis", ipList:"Suspicious IPs", alertHistory:"Alert History"
                    }
                    return (
                      <div key={key} className="flex items-center gap-2">
                        <Checkbox id={key} checked={val}
                          onCheckedChange={c => setIncludeSections(p => ({ ...p, [key]: c as boolean }))} />
                        <Label htmlFor={key} className="text-sm font-normal">{labels[key]}</Label>
                      </div>
                    )
                  })}
                </div>

                <div className="space-y-2">
                  <Label>Export Format</Label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id:"pdf",  icon:FileText,        label:"PDF" },
                      { id:"csv",  icon:FileSpreadsheet, label:"CSV" },
                      { id:"json", icon:FileJson,        label:"JSON" },
                    ].map(({ id, icon: Icon, label }) => (
                      <Button key={id} variant={exportFormat === id ? "default" : "outline"}
                        onClick={() => setExportFormat(id)} className="gap-1 text-xs">
                        <Icon className="h-3 w-3" />{label}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2 pt-2">
                  <Button className="w-full gap-2" onClick={handleExport} disabled={loading}>
                    <Download className="h-4 w-4" />Export Report
                  </Button>
                  <Button variant="outline" className="w-full gap-2 bg-transparent" onClick={load}>
                    <RefreshCw className="h-4 w-4" />Refresh Data
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Report Preview — all real data */}
            <Card className="bg-card border-border lg:col-span-2">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Report Preview</CardTitle>
                    <CardDescription>Live data — updated just now</CardDescription>
                  </div>
                  <Badge className="bg-primary text-primary-foreground">
                    {selectedReport === "overview" ? "Security Overview" :
                     selectedReport === "attacks"  ? "Attack Summary" :
                     selectedReport === "ips"      ? "IP Intelligence" : "Alert History"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">

                {/* Summary */}
                {includeSections.summary && metrics && (
                  <div>
                    <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                      <Activity className="h-4 w-4" />Executive Summary
                    </h3>
                    <div className="grid gap-3 md:grid-cols-4">
                      {[
                        { label: "Total Requests",  val: metrics.total_requests,   color: "text-foreground" },
                        { label: "Blocked",          val: metrics.blocked_requests, color: "text-destructive" },
                        { label: "Unique IPs",       val: metrics.unique_ips,       color: "text-primary" },
                        { label: "Peak RPS",         val: Math.round(metrics.peak_rps), color: "text-warning" },
                      ].map(({ label, val, color }) => (
                        <div key={label} className="rounded-lg border border-border bg-secondary/30 p-3">
                          <p className="text-xs text-muted-foreground">{label}</p>
                          <p className={`text-xl font-bold ${color}`}>{val.toLocaleString()}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Traffic Chart — real RPS data */}
                {includeSections.trafficChart && rpsData.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                      <TrendingUp className="h-4 w-4" />Traffic Overview (last 2 minutes)
                    </h3>
                    <div className="rounded-lg border border-border bg-secondary/30 p-4">
                      <ResponsiveContainer width="100%" height={180}>
                        <AreaChart data={rpsData}>
                          <defs>
                            <linearGradient id="rA" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                              <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                            </linearGradient>
                            <linearGradient id="rB" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                              <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <XAxis dataKey="time" stroke="#525252" fontSize={10} tickLine={false} />
                          <YAxis stroke="#525252" fontSize={10} tickLine={false} />
                          <Tooltip contentStyle={{ backgroundColor:"#141414", border:"1px solid #262626", borderRadius:"8px", color:"#fafafa" }} />
                          <Area type="monotone" dataKey="allowed" stroke="#22c55e" fill="url(#rA)" strokeWidth={2} name="Allowed" />
                          <Area type="monotone" dataKey="blocked" stroke="#ef4444" fill="url(#rB)" strokeWidth={2} name="Blocked" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                )}

                {/* Attack analysis — real data */}
                {includeSections.attackAnalysis && attackStats && (
                  <div>
                    <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                      <Shield className="h-4 w-4" />Attack Analysis
                    </h3>
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="rounded-lg border border-border bg-secondary/30 p-4">
                        <p className="text-sm text-muted-foreground mb-2">Top Attacked URLs</p>
                        {topURLs.length === 0
                          ? <p className="text-xs text-muted-foreground">No attack URL data yet</p>
                          : (
                            <ResponsiveContainer width="100%" height={140}>
                              <BarChart data={topURLs} layout="vertical">
                                <XAxis type="number" stroke="#525252" fontSize={10} />
                                <YAxis type="category" dataKey="url" stroke="#525252" fontSize={9} width={80}
                                  tickFormatter={v => v.length > 12 ? v.slice(0,12)+"..." : v} />
                                <Tooltip contentStyle={{ backgroundColor:"#141414", border:"1px solid #262626", borderRadius:"8px", color:"#fafafa" }} />
                                <Bar dataKey="hits" fill="#ef4444" radius={[0,4,4,0]} />
                              </BarChart>
                            </ResponsiveContainer>
                          )
                        }
                      </div>
                      <div className="rounded-lg border border-border bg-secondary/30 p-4">
                        <p className="text-sm text-muted-foreground mb-2">Attack Types</p>
                        {attackTypes.length === 0
                          ? <p className="text-xs text-muted-foreground py-8 text-center">No attacks recorded yet</p>
                          : (
                            <ResponsiveContainer width="100%" height={140}>
                              <PieChart>
                                <Pie data={attackTypes} cx="50%" cy="50%" innerRadius={25} outerRadius={55}
                                  paddingAngle={2} dataKey="value"
                                  label={({ type, percent }) => percent > 0.05 ? `${type} ${(percent*100).toFixed(0)}%` : ""}>
                                  {attackTypes.map((e, i) => <Cell key={i} fill={e.color} />)}
                                </Pie>
                                <Tooltip contentStyle={{ backgroundColor:"#141414", border:"1px solid #262626", borderRadius:"8px", color:"#fafafa" }} />
                              </PieChart>
                            </ResponsiveContainer>
                          )
                        }
                      </div>
                    </div>
                  </div>
                )}

                {/* IP List — real threats */}
                {includeSections.ipList && (
                  <div>
                    <h3 className="font-semibold text-foreground mb-3">Top Suspicious IPs</h3>
                    {topThreats.length === 0
                      ? <p className="text-sm text-muted-foreground">No suspicious IPs tracked yet</p>
                      : (
                        <div className="rounded-lg border border-border overflow-hidden">
                          <table className="w-full text-sm">
                            <thead className="bg-secondary/50">
                              <tr>
                                {["IP","Score","Status","Reason"].map(h => (
                                  <th key={h} className="px-4 py-2 text-left text-muted-foreground">{h}</th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {topThreats.map(item => (
                                <tr key={item.ip} className="border-t border-border">
                                  <td className="px-4 py-2 font-mono text-xs">{item.ip}</td>
                                  <td className="px-4 py-2 font-bold text-destructive">{item.score}</td>
                                  <td className="px-4 py-2">
                                    <Badge variant={item.status === "blocked" ? "destructive" : "outline"}
                                      className={item.status === "suspicious" ? "bg-warning/20 text-warning-foreground" : ""}>
                                      {item.status}
                                    </Badge>
                                  </td>
                                  <td className="px-4 py-2 text-muted-foreground truncate max-w-[120px]">{item.reason || "—"}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )
                    }
                  </div>
                )}

                {/* Alert history — real alerts */}
                {includeSections.alertHistory && (
                  <div>
                    <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                      <Clock className="h-4 w-4" />Recent Alerts
                    </h3>
                    {recentAlerts.length === 0
                      ? <p className="text-sm text-muted-foreground">No active alerts</p>
                      : (
                        <div className="space-y-2">
                          {recentAlerts.map((alert, i) => (
                            <div key={i} className="flex items-center justify-between rounded-lg border border-border bg-secondary/30 p-3">
                              <span className="text-sm text-foreground">{alert.message}</span>
                              <div className="flex items-center gap-2">
                                <Badge className={
                                  alert.severity === "critical" ? "bg-destructive text-destructive-foreground" :
                                  alert.severity === "high"     ? "bg-warning text-warning-foreground" :
                                  "bg-primary text-primary-foreground"
                                }>{alert.severity}</Badge>
                                <span className="text-xs text-muted-foreground">
                                  {new Date(alert.timestamp).toLocaleTimeString()}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )
                    }
                  </div>
                )}

              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
