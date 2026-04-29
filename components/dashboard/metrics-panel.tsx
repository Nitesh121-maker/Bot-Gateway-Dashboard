"use client"

import type React from "react"
import { useEffect, useState, useCallback } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { api, type Metrics } from "@/lib/api"
import { Activity, Shield, ShieldOff, Gauge, TrendingUp, Users, AlertTriangle } from "lucide-react"

function MetricCard({ title, value, icon: Icon, trend, color = "primary" }: {
  title: string; value: string | number; icon: React.ComponentType<{ className?: string }>;
  trend?: string; color?: "primary" | "success" | "destructive" | "warning"
}) {
  const colorClasses = { primary: "text-primary", success: "text-success", destructive: "text-destructive", warning: "text-warning" }
  return (
    <Card className="bg-card border-border">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <Icon className={`h-4 w-4 ${colorClasses[color]}`} />
      </CardHeader>
      <CardContent>
        <div className={`text-2xl font-bold ${colorClasses[color]}`}>
          {typeof value === "number" ? value.toLocaleString() : value}
        </div>
        {trend && <p className="text-xs text-muted-foreground mt-1">{trend}</p>}
      </CardContent>
    </Card>
  )
}

export function MetricsPanel() {
  const [metrics, setMetrics] = useState<Metrics | null>(null)
  const [error, setError] = useState(false)

  const load = useCallback(async () => {
    try {
      const data = await api.metrics()
      setMetrics(data)
      setError(false)
    } catch {
      setError(true)
    }
  }, [])

  useEffect(() => {
    load()
    const t = setInterval(load, 3000)
    return () => clearInterval(t)
  }, [load])

  if (error) return (
    <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
      Cannot connect to BotGateway API. Check that the gateway is running and NEXT_PUBLIC_API_URL is set.
    </div>
  )

  const m = metrics ?? { total_requests:0, allowed_requests:0, blocked_requests:0, current_rps:0, peak_rps:0, unique_ips:0, active_bans:0, top_aggressive_ip:"—", uptime_seconds:0 }
  const blockPct = m.total_requests > 0 ? ((m.blocked_requests / m.total_requests) * 100).toFixed(1) : "0.0"
  const allowPct = m.total_requests > 0 ? ((m.allowed_requests / m.total_requests) * 100).toFixed(1) : "0.0"

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <MetricCard title="Total Requests Today" value={m.total_requests} icon={Activity} trend="+live" color="primary" />
      <MetricCard title="Allowed Requests" value={m.allowed_requests} icon={Shield} trend={`${allowPct}% of total`} color="success" />
      <MetricCard title="Blocked Requests" value={m.blocked_requests} icon={ShieldOff} trend={`${blockPct}% of total`} color="destructive" />
      <MetricCard title="Current RPS" value={m.current_rps.toFixed(1)} icon={Gauge} trend={`Peak: ${m.peak_rps.toFixed(1)} RPS`} color="warning" />
      <MetricCard title="Peak RPS (5 min)" value={m.peak_rps.toFixed(1)} icon={TrendingUp} trend="Last 5 minutes" color="primary" />
      <MetricCard title="Unique IPs" value={m.unique_ips} icon={Users} trend="Today" color="primary" />
      <MetricCard title="Top Aggressive IP" value={m.top_aggressive_ip || "—"} icon={AlertTriangle} trend={`${m.active_bans} active bans`} color="destructive" />
      <Card className="bg-card border-border">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">System Status</CardTitle>
          <div className="h-2 w-2 animate-pulse rounded-full bg-success" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-success">Online</div>
          <p className="text-xs text-muted-foreground mt-1">
            Uptime {Math.floor(m.uptime_seconds / 3600)}h {Math.floor((m.uptime_seconds % 3600) / 60)}m
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
