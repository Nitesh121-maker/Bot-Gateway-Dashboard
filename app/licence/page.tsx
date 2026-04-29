"use client"
import { useState, useEffect } from "react"
import { Sidebar } from "@/components/sidebar"
import { Header } from "@/components/header"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { api, type LicenceInfo } from "@/lib/api"
import { useToast } from "@/hooks/use-toast"
import { Shield, CheckCircle, XCircle, Key, TrendingUp, Globe, Zap } from "lucide-react"

const PLANS = [
  { id: "free",     name: "Free",     price: 0,    sites: 1,    reqs: "10K/day",   features: ["Basic bot blocking","Rate limiting","Attack detection"],          missing: ["Dashboard","AI scoring","Alerts","API access"] },
  { id: "pro",      name: "Pro",      price: 999,  sites: 5,    reqs: "100K/day",  features: ["All Free features","Real-time dashboard","Email alerts","5 sites"], missing: ["AI behavioral scoring","API access"] },
  { id: "business", name: "Business", price: 3499, sites: 20,   reqs: "Unlimited", features: ["All Pro features","AI behavioral scoring","API access","20 sites"], missing: [] },
  { id: "agency",   name: "Agency",   price: 9999, sites: "∞",  reqs: "Unlimited", features: ["Everything","Unlimited sites","White-label","Priority support"],    missing: [] },
]

export default function LicencePage() {
  const [info, setInfo]     = useState<LicenceInfo | null>(null)
  const [key, setKey]       = useState("")
  const [loading, setLoading] = useState(true)
  const [activating, setActivating] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    api.getLicence().then(setInfo).catch(() => {}).finally(() => setLoading(false))
  }, [])

  const activate = async () => {
    if (!key.trim()) return
    setActivating(true)
    try {
      await api.activateLicence(key.trim())
      const updated = await api.getLicence()
      setInfo(updated)
      setKey("")
      toast({ title: "Licence activated", description: `Plan: ${updated.plan}` })
    } catch (e) {
      toast({ title: "Invalid licence key", description: "Check the key and try again", variant: "destructive" })
    }
    setActivating(false)
  }

  const reqPct = info && info.requests_limit > 0
    ? Math.min(100, Math.round((info.requests_today / info.requests_limit) * 100))
    : 0

  const sitePct = info && info.sites_limit > 0
    ? Math.min(100, Math.round((info.sites_used / info.sites_limit) * 100))
    : 0

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <main className="pl-64 transition-all duration-300">
        <Header title="Licence & Usage" description="Manage your plan and monitor usage limits" />
        <div className="space-y-6 p-6">

          {/* Current plan status */}
          <div className="grid gap-4 md:grid-cols-3">
            <Card className="bg-card border-border md:col-span-2">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="h-5 w-5 text-primary" />
                    Current Plan
                  </CardTitle>
                  <Badge className={
                    info?.plan === "agency" ? "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200" :
                    info?.plan === "business" ? "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200" :
                    info?.plan === "pro" ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200" :
                    "bg-secondary text-secondary-foreground"
                  }>
                    {loading ? "Loading..." : (info?.plan?.toUpperCase() || "FREE")}
                  </Badge>
                </div>
                <CardDescription>
                  {info?.valid_until ? `Valid until ${info.valid_until}` : "No expiry set"}
                  {info?.licence_key ? ` · Key: ${info.licence_key}` : " · No key activated"}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Requests usage */}
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-muted-foreground flex items-center gap-1"><TrendingUp className="h-3 w-3" />Requests today</span>
                    <span className="font-medium">
                      {info?.requests_today?.toLocaleString() ?? 0} / {info?.requests_limit === -1 ? "Unlimited" : info?.requests_limit?.toLocaleString() ?? "10,000"}
                    </span>
                  </div>
                  {info?.requests_limit !== -1 && (
                    <div className="h-2 bg-secondary rounded-full overflow-hidden">
                      <div className={`h-full rounded-full transition-all ${reqPct > 80 ? "bg-destructive" : reqPct > 60 ? "bg-warning" : "bg-primary"}`}
                        style={{ width: `${reqPct}%` }} />
                    </div>
                  )}
                  {info?.requests_limit === -1 && (
                    <div className="h-2 bg-primary/20 rounded-full"><div className="h-full w-full bg-primary/40 rounded-full" /></div>
                  )}
                </div>

                {/* Sites usage */}
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-muted-foreground flex items-center gap-1"><Globe className="h-3 w-3" />Sites protected</span>
                    <span className="font-medium">
                      {info?.sites_used ?? 0} / {info?.sites_limit === -1 ? "Unlimited" : info?.sites_limit ?? 1}
                    </span>
                  </div>
                  {info?.sites_limit !== -1 && (
                    <div className="h-2 bg-secondary rounded-full overflow-hidden">
                      <div className={`h-full rounded-full transition-all ${sitePct > 80 ? "bg-destructive" : "bg-primary"}`}
                        style={{ width: `${sitePct}%` }} />
                    </div>
                  )}
                </div>

                {/* Features */}
                <div className="grid grid-cols-2 gap-2 pt-2">
                  {[
                    { label: "Dashboard access",  key: "dashboard_access" },
                    { label: "AI behavioral scoring", key: "ai_scoring" },
                    { label: "Alerts & notifications", key: "alerts_enabled" },
                    { label: "API access",         key: "api_access" },
                  ].map(f => {
                    const allowed = (info as any)?.[f.key]
                    return (
                      <div key={f.key} className="flex items-center gap-2 text-sm">
                        {allowed
                          ? <CheckCircle className="h-4 w-4 text-success" />
                          : <XCircle className="h-4 w-4 text-muted-foreground" />}
                        <span className={allowed ? "text-foreground" : "text-muted-foreground"}>{f.label}</span>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Activate key */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Key className="h-5 w-5" />Activate Licence</CardTitle>
                <CardDescription>Enter your key from the purchase email</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Licence Key</Label>
                  <Input className="mt-1 bg-secondary font-mono text-sm"
                    placeholder="BOTGW-XXXX-XXXX-XXXX"
                    value={key} onChange={e => setKey(e.target.value.toUpperCase())}
                    onKeyDown={e => e.key === "Enter" && activate()} />
                </div>
                <Button className="w-full gap-2" onClick={activate} disabled={!key.trim() || activating}>
                  <Zap className="h-4 w-4" />
                  {activating ? "Activating..." : "Activate Key"}
                </Button>
                <p className="text-xs text-muted-foreground text-center">
                  Don&apos;t have a key?{" "}
                  <a href="mailto:sales@botgateway.io" className="text-primary underline">Contact sales</a>
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Plan comparison */}
          <div>
            <h2 className="text-lg font-medium mb-4">Available Plans</h2>
            <div className="grid gap-4 md:grid-cols-4">
              {PLANS.map(plan => {
                const isCurrent = info?.plan === plan.id
                return (
                  <Card key={plan.id} className={`bg-card border-border ${isCurrent ? "border-primary border-2" : ""}`}>
                    {isCurrent && (
                      <div className="bg-primary text-primary-foreground text-center text-xs font-medium py-1 rounded-t-lg">
                        Current Plan
                      </div>
                    )}
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base">{plan.name}</CardTitle>
                      <div className="flex items-baseline gap-1">
                        <span className="text-2xl font-bold">
                          {plan.price === 0 ? "Free" : `₹${plan.price.toLocaleString()}`}
                        </span>
                        {plan.price > 0 && <span className="text-sm text-muted-foreground">/month</span>}
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="text-xs space-y-1">
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <Globe className="h-3 w-3" />
                          <span>{plan.sites} {typeof plan.sites === "number" && plan.sites !== -1 ? "site" + (plan.sites > 1 ? "s" : "") : "sites"}</span>
                        </div>
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <TrendingUp className="h-3 w-3" />
                          <span>{plan.reqs}</span>
                        </div>
                      </div>
                      <div className="space-y-1">
                        {plan.features.map(f => (
                          <div key={f} className="flex items-center gap-1 text-xs">
                            <CheckCircle className="h-3 w-3 text-success flex-shrink-0" />
                            <span>{f}</span>
                          </div>
                        ))}
                        {plan.missing.map(f => (
                          <div key={f} className="flex items-center gap-1 text-xs text-muted-foreground">
                            <XCircle className="h-3 w-3 flex-shrink-0" />
                            <span>{f}</span>
                          </div>
                        ))}
                      </div>
                      {!isCurrent && plan.price > 0 && (
                        <Button size="sm" variant="outline" className="w-full mt-2">
                          Upgrade →
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
