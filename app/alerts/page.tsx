"use client"
import { useState, useEffect, useCallback } from "react"
import { Sidebar } from "@/components/sidebar"
import { Header } from "@/components/header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { api, type Alert } from "@/lib/api"
import { Bell, ShieldAlert, TrendingUp, Users, AlertTriangle, CheckCircle, Clock, Trash2, Settings, Save } from "lucide-react"
import { cn } from "@/lib/utils"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { useToast } from "@/hooks/use-toast"

const severityStyles = {
  critical: { badge: "bg-destructive text-destructive-foreground", border: "border-l-destructive" },
  high:     { badge: "bg-warning text-warning-foreground",         border: "border-l-warning" },
  medium:   { badge: "bg-primary text-primary-foreground",         border: "border-l-primary" },
  low:      { badge: "bg-muted text-muted-foreground",             border: "border-l-muted-foreground" },
}
const typeIcons = { dos: ShieldAlert, spike: TrendingUp, "bot-cluster": Users, "brute-force": AlertTriangle }

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [notifSettings, setNotifSettings] = useState<any>({})
  const { toast } = useToast()

  const load = useCallback(async () => {
    try { setAlerts(await api.alerts()) } catch {}
  }, [])

  useEffect(() => {
    load()
    const t = setInterval(load, 10000)
    api.getNotifications().then(setNotifSettings).catch(() => {})
    return () => clearInterval(t)
  }, [load])

  const resolveAlert = async (id: string) => {
    await api.resolveAlert(id)
    load()
  }

  const saveNotifications = async () => {
    try { await api.saveNotifications(notifSettings); toast({ title: "Saved", description: "Notification settings updated" }) }
    catch { toast({ title: "Error", variant: "destructive" }) }
  }

  const unresolved = alerts.filter(a => !a.resolved)
  const critical = alerts.filter(a => a.severity === "critical" && !a.resolved)

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <main className="pl-64 transition-all duration-300">
        <Header title="Alerts Center" description="Security alerts from BotGateway" />
        <div className="space-y-6 p-6">
          <div className="grid gap-4 md:grid-cols-4">
            {[
              { label: "Active Alerts", val: unresolved.length, icon: Bell, color: "text-primary" },
              { label: "Critical", val: critical.length, icon: ShieldAlert, color: "text-destructive" },
              { label: "Resolved Today", val: alerts.filter(a => a.resolved).length, icon: CheckCircle, color: "text-success" },
              { label: "Total Today", val: alerts.length, icon: AlertTriangle, color: "text-warning" },
            ].map(({ label, val, icon: Icon, color }) => (
              <Card key={label} className="bg-card border-border">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div><p className="text-sm text-muted-foreground">{label}</p><p className={`text-2xl font-bold ${color}`}>{val}</p></div>
                    <Icon className={`h-8 w-8 ${color}`} />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Tabs defaultValue="alerts" className="w-full">
            <TabsList className="bg-secondary">
              <TabsTrigger value="alerts" className="gap-2"><Bell className="h-4 w-4" />Recent Alerts</TabsTrigger>
              <TabsTrigger value="settings" className="gap-2"><Settings className="h-4 w-4" />Notification Settings</TabsTrigger>
            </TabsList>

            <TabsContent value="alerts" className="mt-6">
              <Card className="bg-card border-border">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Recent Alerts</CardTitle>
                    <Button variant="outline" size="sm" onClick={() => alerts.filter(a => !a.resolved).forEach(a => resolveAlert(a.id))}>Mark All Resolved</Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {alerts.length === 0 && <p className="text-sm text-muted-foreground text-center py-8">No alerts yet. Gateway will push alerts as threats are detected.</p>}
                  <div className="space-y-3">
                    {alerts.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).map(alert => {
                      const styles = severityStyles[alert.severity]
                      const Icon = typeIcons[alert.type] ?? AlertTriangle
                      return (
                        <div key={alert.id} className={cn("flex items-center justify-between rounded-lg border border-border bg-secondary/30 p-4 border-l-4", styles.border, alert.resolved && "opacity-60")}>
                          <div className="flex items-center gap-4">
                            <Icon className="h-5 w-5" />
                            <div>
                              <div className="flex items-center gap-2">
                                <p className="font-medium text-foreground">{alert.message}</p>
                                <Badge className={styles.badge}>{alert.severity}</Badge>
                                {alert.resolved && <Badge className="bg-success/20 text-success">Resolved</Badge>}
                              </div>
                              <div className="flex items-center gap-4 mt-1">
                                <span className="text-sm text-muted-foreground flex items-center gap-1"><Clock className="h-3 w-3" />{new Date(alert.timestamp).toLocaleString()}</span>
                                {alert.ip && <span className="text-sm font-mono text-muted-foreground">IP: {alert.ip}</span>}
                              </div>
                            </div>
                          </div>
                          {!alert.resolved && (
                            <Button variant="outline" size="sm" onClick={() => resolveAlert(alert.id)} className="gap-1">
                              <CheckCircle className="h-4 w-4" />Resolve
                            </Button>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="settings" className="mt-6 space-y-6">
              <Card className="bg-card border-border">
                <CardHeader><CardTitle>Notification Channels</CardTitle><CardDescription>Where to send alerts</CardDescription></CardHeader>
                <CardContent className="space-y-6">
                  {["email","telegram","discord"].map(ch => (
                    <div key={ch} className="rounded-lg border border-border bg-secondary/30 p-4">
                      <div className="flex items-center justify-between mb-4">
                        <p className="font-medium capitalize text-foreground">{ch}</p>
                        <Switch checked={notifSettings[ch]?.enabled ?? false} onCheckedChange={v => setNotifSettings((p: any) => ({ ...p, [ch]: { ...(p[ch] ?? {}), enabled: v } }))} />
                      </div>
                      {notifSettings[ch]?.enabled && (
                        <div className="space-y-2 pl-4">
                          {ch === "email" && <div><Label className="text-sm">Email Address</Label><Input className="mt-1 bg-secondary" value={notifSettings.email?.address ?? ""} onChange={e => setNotifSettings((p: any) => ({ ...p, email: { ...p.email, address: e.target.value } }))} /></div>}
                          {ch === "telegram" && <div className="grid gap-2 md:grid-cols-2"><div><Label className="text-sm">Bot Token</Label><Input className="mt-1 bg-secondary" placeholder="123456:ABC..." value={notifSettings.telegram?.botToken ?? ""} onChange={e => setNotifSettings((p: any) => ({ ...p, telegram: { ...p.telegram, botToken: e.target.value } }))} /></div><div><Label className="text-sm">Chat ID</Label><Input className="mt-1 bg-secondary" value={notifSettings.telegram?.chatId ?? ""} onChange={e => setNotifSettings((p: any) => ({ ...p, telegram: { ...p.telegram, chatId: e.target.value } }))} /></div></div>}
                          {ch === "discord" && <div><Label className="text-sm">Webhook URL</Label><Input className="mt-1 bg-secondary" placeholder="https://discord.com/api/webhooks/..." value={notifSettings.discord?.webhookUrl ?? ""} onChange={e => setNotifSettings((p: any) => ({ ...p, discord: { ...p.discord, webhookUrl: e.target.value } }))} /></div>}
                        </div>
                      )}
                    </div>
                  ))}
                </CardContent>
              </Card>
              <div className="flex justify-end"><Button onClick={saveNotifications} className="gap-2"><Save className="h-4 w-4" />Save Settings</Button></div>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  )
}
