"use client"
import { useEffect, useState, useCallback } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { api, type AttackStats } from "@/lib/api"
import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts"

export function AttackCharts() {
  const [stats, setStats] = useState<AttackStats | null>(null)

  const load = useCallback(async () => {
    try { setStats(await api.attackStats()) } catch {}
  }, [])

  useEffect(() => { load(); const t = setInterval(load, 10000); return () => clearInterval(t) }, [load])

  const urls = stats?.top_urls ?? []
  const types = stats?.attack_types ?? []

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card className="bg-card border-border">
        <CardHeader><CardTitle>Top Attacked URLs</CardTitle></CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={urls} layout="vertical">
              <XAxis type="number" stroke="#525252" fontSize={11} />
              <YAxis type="category" dataKey="url" stroke="#525252" fontSize={10} width={120} />
              <Tooltip contentStyle={{ backgroundColor:"#141414", border:"1px solid #262626", borderRadius:"8px", color:"#fafafa" }} />
              <Bar dataKey="hits" fill="#ef4444" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
      <Card className="bg-card border-border">
        <CardHeader><CardTitle>Attack Types</CardTitle></CardHeader>
        <CardContent className="flex items-center justify-center">
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={types} dataKey="value" nameKey="type" cx="50%" cy="50%" outerRadius={90} label={({ type, percent }) => `${type} ${(percent * 100).toFixed(0)}%`} labelLine={false} fontSize={11}>
                {types.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor:"#141414", border:"1px solid #262626", borderRadius:"8px", color:"#fafafa" }} />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  )
}
