"use client"
import { useEffect, useState, useCallback } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { api, type RPSPoint } from "@/lib/api"
import { Area, AreaChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend } from "recharts"

export function TrafficChart() {
  const [data, setData] = useState<RPSPoint[]>([])

  const load = useCallback(async () => {
    try { setData(await api.rps()) } catch {}
  }, [])

  useEffect(() => {
    load()
    const t = setInterval(load, 3000)
    return () => clearInterval(t)
  }, [load])

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <span>Real-time Traffic (RPS)</span>
          <span className="h-2 w-2 animate-pulse rounded-full bg-success" />
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={data}>
            <defs>
              <linearGradient id="allowedGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="blockedGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="time" stroke="#525252" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis stroke="#525252" fontSize={12} tickLine={false} axisLine={false} />
            <Tooltip contentStyle={{ backgroundColor: "#141414", border: "1px solid #262626", borderRadius: "8px", color: "#fafafa" }} />
            <Legend />
            <Area type="monotone" dataKey="allowed" stroke="#22c55e" fill="url(#allowedGradient)" strokeWidth={2} name="Allowed" />
            <Area type="monotone" dataKey="blocked" stroke="#ef4444" fill="url(#blockedGradient)" strokeWidth={2} name="Blocked" />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
