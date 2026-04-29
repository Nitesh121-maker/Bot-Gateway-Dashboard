"use client"

import { Sidebar } from "@/components/sidebar"
import { Header } from "@/components/header"
import { MetricsPanel } from "@/components/dashboard/metrics-panel"
import { TrafficChart } from "@/components/dashboard/traffic-chart"
import { TopIPsTable } from "@/components/dashboard/top-ips-table"
import { AttackCharts } from "@/components/dashboard/attack-charts"

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <main className="pl-64 transition-all duration-300">
        <Header title="Dashboard" description="Real-time security monitoring and analytics" />
        <div className="space-y-6 p-6">
          <MetricsPanel />
          <TrafficChart />
          <AttackCharts />
          <TopIPsTable limit={5} />
        </div>
      </main>
    </div>
  )
}
