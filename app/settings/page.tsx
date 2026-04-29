"use client"
import { useState, useEffect } from "react"
import { Sidebar } from "@/components/sidebar"
import { Header } from "@/components/header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Slider } from "@/components/ui/slider"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Settings, Shield, AlertTriangle, Clock, Save, RotateCcw, Plus, Trash2, Pencil, Globe } from "lucide-react"
import { api, type RateLimitSettings, type SecurityRule, type SiteConfig } from "@/lib/api"
import { useToast } from "@/hooks/use-toast"

const RATE_DEFAULTS: RateLimitSettings = {
  requestsPerMinute: 100, blockDuration: 60, autoUnblock: true,
  autoUnblockMinutes: 30, burstThreshold: 20, cooldownTime: 5,
}
const BLANK_RULE: Omit<SecurityRule,"id"> = { name:"", description:"", enabled:true, threshold:10, action:"block" }

export default function SettingsPage() {
  const { toast } = useToast()
  const [rateLimits, setRateLimits]   = useState<RateLimitSettings>(RATE_DEFAULTS)
  const [rules, setRules]             = useState<SecurityRule[]>([])
  const [suspiciousURLs, setURLs]     = useState<string[]>([])
  const [siteConfig, setSiteConfig]   = useState<SiteConfig>({ target_url: "", site_name: "" })
  const [newUrl, setNewUrl]           = useState("")
  const [saving, setSaving]           = useState(false)
  const [editingRule, setEditingRule] = useState<SecurityRule | null>(null)
  const [addingRule, setAddingRule]   = useState(false)
  const [newRule, setNewRule]         = useState<Omit<SecurityRule,"id">>(BLANK_RULE)

  useEffect(() => {
    api.getRateLimits().then(setRateLimits).catch(() => {})
    api.getRules().then(setRules).catch(() => {})
    api.getSuspiciousURLs().then(setURLs).catch(() => {})
    api.getSiteConfig().then(setSiteConfig).catch(() => {})
  }, [])

  const save = async (fn: () => Promise<any>, msg: string) => {
    setSaving(true)
    try { await fn(); toast({ title: "Saved", description: msg }) }
    catch { toast({ title: "Error", variant: "destructive" }) }
    setSaving(false)
  }

  const saveSiteConfig = () => save(
    () => api.saveSiteConfig(siteConfig),
    `Gateway will now protect: ${siteConfig.target_url}`
  )

  const saveRateLimits = () => save(() => api.saveRateLimits(rateLimits), "Rate limits updated (live)")

  const saveRules = async (updated: SecurityRule[]) => {
    setSaving(true)
    try { await api.saveRules(updated); setRules(updated); toast({ title: "Saved", description: "Security rules updated (live)" }) }
    catch { toast({ title: "Error", variant: "destructive" }) }
    setSaving(false)
  }

  const toggleRule   = (id: string) => saveRules(rules.map(r => r.id === id ? {...r,enabled:!r.enabled} : r))
  const updateThresh = (id: string, t: number) => setRules(p => p.map(r => r.id === id ? {...r,threshold:t} : r))
  const deleteRule   = (id: string) => saveRules(rules.filter(r => r.id !== id))
  const addRule      = async () => {
    if (!newRule.name.trim()) return
    await saveRules([...rules, {...newRule, id: Date.now().toString()}])
    setAddingRule(false); setNewRule(BLANK_RULE)
  }
  const saveEdit = async () => { if (!editingRule) return; await saveRules(rules.map(r => r.id === editingRule.id ? editingRule : r)); setEditingRule(null) }

  const saveURLs = (updated: string[]) => save(() => api.saveSuspiciousURLs(updated).then(() => setURLs(updated)), "URL patterns updated (live)")
  const addUrl = () => { const u = newUrl.trim(); if (u && !suspiciousURLs.includes(u)) { saveURLs([...suspiciousURLs, u]); setNewUrl("") } }

  const actionColor = (a: string) => a === "block" ? "destructive" : a === "rate-limit" ? "outline" : "secondary"

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <main className="pl-64 transition-all duration-300">
        <Header title="Settings" description="All changes save to Redis instantly — no gateway restart needed" />
        <div className="space-y-6 p-6">
          <Tabs defaultValue="site">
            <TabsList className="bg-secondary">
              <TabsTrigger value="site" className="gap-2"><Globe className="h-4 w-4" />Website to Protect</TabsTrigger>
              <TabsTrigger value="rate-limits" className="gap-2"><Clock className="h-4 w-4" />Rate Limits</TabsTrigger>
              <TabsTrigger value="security-rules" className="gap-2"><Shield className="h-4 w-4" />Security Rules</TabsTrigger>
              <TabsTrigger value="suspicious-urls" className="gap-2"><AlertTriangle className="h-4 w-4" />Suspicious URLs</TabsTrigger>
            </TabsList>

            {/* ── SITE CONFIG ── */}
            <TabsContent value="site" className="mt-6">
              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2"><Globe className="h-5 w-5" />Website to Protect</CardTitle>
                  <CardDescription>
                    The gateway proxies all traffic to this URL. Requests come in on port 8080 and are
                    forwarded to your website after filtering. The full path is preserved — so
                    <code className="mx-1 px-1 bg-secondary rounded text-xs">localhost:8080/search-live-data</code>
                    becomes
                    <code className="mx-1 px-1 bg-secondary rounded text-xs">https://yoursite.com/search-live-data</code>
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label>Target URL <span className="text-destructive">*</span></Label>
                    <Input
                      placeholder="https://www.yoursite.com"
                      value={siteConfig.target_url}
                      onChange={e => setSiteConfig(p => ({...p, target_url: e.target.value}))}
                      className="bg-secondary font-mono"
                    />
                    <p className="text-xs text-muted-foreground">
                      Include the full URL with https://. Do not add a trailing slash unless your site requires it.
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label>Site Name (optional)</Label>
                    <Input
                      placeholder="My E-commerce Store"
                      value={siteConfig.site_name}
                      onChange={e => setSiteConfig(p => ({...p, site_name: e.target.value}))}
                      className="bg-secondary"
                    />
                    <p className="text-xs text-muted-foreground">
                      A friendly name shown in reports and alerts. Does not affect functionality.
                    </p>
                  </div>

                  {siteConfig.target_url && (
                    <div className="rounded-lg border border-border bg-secondary/30 p-4 space-y-2">
                      <p className="text-sm font-medium">How it works after saving:</p>
                      <div className="font-mono text-xs space-y-1">
                        <p className="text-muted-foreground">Visitor requests →</p>
                        <p className="text-primary">http://localhost:8080/any-page</p>
                        <p className="text-muted-foreground">Gateway filters, then forwards to →</p>
                        <p className="text-success">{siteConfig.target_url}/any-page</p>
                      </div>
                    </div>
                  )}

                  <div className="flex justify-end">
                    <Button onClick={saveSiteConfig} disabled={saving || !siteConfig.target_url} className="gap-2">
                      <Save className="h-4 w-4" />Save Target URL
                    </Button>
                  </div>

                  <div className="rounded-lg border border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/30 p-4">
                    <p className="text-sm font-medium text-amber-800 dark:text-amber-200 mb-1">Important</p>
                    <p className="text-xs text-amber-700 dark:text-amber-300">
                      Saving here stores the URL in Redis for the dashboard display. To permanently change the
                      gateway target, also update <code className="bg-amber-100 dark:bg-amber-900 px-1 rounded">GATEWAY_TARGET_URL</code> in
                      your gateway <code className="bg-amber-100 dark:bg-amber-900 px-1 rounded">.env</code> file and restart the gateway.
                      The gateway reads the target URL from the .env file at startup, not from Redis.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* ── RATE LIMITS ── */}
            <TabsContent value="rate-limits" className="mt-6">
              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2"><Settings className="h-5 w-5" />Rate Limit Settings</CardTitle>
                  <CardDescription>Controls how many requests each IP can make. Saved to Redis — gateway reads on next request.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid gap-6 md:grid-cols-2">
                    {([
                      { key:"requestsPerMinute" as const, label:"Requests per minute per IP", min:10, max:1000, step:10, desc:"IPs exceeding this get 429" },
                      { key:"blockDuration"     as const, label:"Block duration (seconds)",    min:10, max:3600, step:10, desc:"How long a blocked IP stays blocked" },
                      { key:"burstThreshold"    as const, label:"Burst limit (5 seconds)",     min:3,  max:100,  step:1,  desc:"Max requests in any 5-second window" },
                      { key:"cooldownTime"      as const, label:"Cooldown time (seconds)",     min:1,  max:60,   step:1,  desc:"Burst window duration" },
                    ]).map(({ key, label, min, max, step, desc }) => (
                      <div key={key} className="space-y-3">
                        <Label>{label}</Label>
                        <div className="flex items-center gap-4">
                          <Slider value={[rateLimits[key] as number]}
                            onValueChange={([v]) => setRateLimits(p => ({...p,[key]:v}))}
                            min={min} max={max} step={step} className="flex-1" />
                          <Input type="number" value={rateLimits[key] as number}
                            onChange={e => setRateLimits(p => ({...p,[key]:Number(e.target.value)||min}))}
                            className="w-24 bg-secondary" />
                        </div>
                        <p className="text-xs text-muted-foreground">{desc}</p>
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center justify-between rounded-lg border border-border bg-secondary/30 p-4">
                    <div>
                      <Label>Auto-unblock after timeout</Label>
                      <p className="text-sm text-muted-foreground">Lift bans automatically after the timeout</p>
                    </div>
                    <div className="flex items-center gap-4">
                      {rateLimits.autoUnblock && (
                        <div className="flex items-center gap-2">
                          <Input type="number" value={rateLimits.autoUnblockMinutes}
                            onChange={e => setRateLimits(p => ({...p,autoUnblockMinutes:Number(e.target.value)||30}))}
                            className="w-20 bg-secondary" />
                          <span className="text-sm text-muted-foreground">minutes</span>
                        </div>
                      )}
                      <Switch checked={rateLimits.autoUnblock} onCheckedChange={v => setRateLimits(p => ({...p,autoUnblock:v}))} />
                    </div>
                  </div>
                  <div className="flex justify-end gap-3">
                    <Button variant="outline" onClick={() => setRateLimits(RATE_DEFAULTS)} className="gap-2 bg-transparent">
                      <RotateCcw className="h-4 w-4" />Reset
                    </Button>
                    <Button onClick={saveRateLimits} disabled={saving} className="gap-2">
                      <Save className="h-4 w-4" />Save to Gateway
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* ── SECURITY RULES ── */}
            <TabsContent value="security-rules" className="mt-6">
              <Card className="bg-card border-border">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2"><Shield className="h-5 w-5" />Security Rules</CardTitle>
                      <CardDescription>Toggle, edit thresholds, add or delete rules. All changes save to Redis immediately.</CardDescription>
                    </div>
                    <Button className="gap-2" onClick={() => setAddingRule(true)}><Plus className="h-4 w-4" />Add Rule</Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {rules.length === 0 && (
                    <p className="text-center text-sm text-muted-foreground py-8">No rules loaded. Make sure gateway is running.</p>
                  )}
                  <div className="space-y-3">
                    {rules.map(rule => (
                      <div key={rule.id} className="flex items-center justify-between rounded-lg border border-border bg-secondary/30 p-4">
                        <div className="flex items-center gap-4">
                          <Switch checked={rule.enabled} onCheckedChange={() => toggleRule(rule.id)} />
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-medium">{rule.name}</p>
                              <Badge variant={actionColor(rule.action) as any}
                                className={rule.action === "rate-limit" ? "bg-warning text-warning-foreground" : ""}>
                                {rule.action}
                              </Badge>
                              {!rule.enabled && <Badge variant="outline" className="text-muted-foreground">Disabled</Badge>}
                            </div>
                            <p className="text-sm text-muted-foreground">{rule.description}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-2">
                            <Label className="text-sm text-muted-foreground">Threshold:</Label>
                            <Input type="number" value={rule.threshold}
                              onChange={e => updateThresh(rule.id, Number(e.target.value)||0)}
                              onBlur={() => saveRules(rules)}
                              className="w-20 bg-secondary" disabled={!rule.enabled} />
                          </div>
                          <Button variant="ghost" size="icon" onClick={() => setEditingRule({...rule})}><Pencil className="h-4 w-4" /></Button>
                          <Button variant="ghost" size="icon" onClick={() => deleteRule(rule.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                        </div>
                      </div>
                    ))}
                  </div>
                  {rules.length > 0 && (
                    <div className="mt-6 flex justify-end">
                      <Button onClick={() => saveRules(rules)} disabled={saving} className="gap-2">
                        <Save className="h-4 w-4" />Save All Rules
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* ── SUSPICIOUS URLS ── */}
            <TabsContent value="suspicious-urls" className="mt-6">
              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2"><AlertTriangle className="h-5 w-5" />Suspicious URL Patterns</CardTitle>
                  <CardDescription>Requests hitting these paths get flagged. Each hit adds to the IP's bot score.</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="mb-4 flex gap-2">
                    <Input placeholder="Add path e.g. /.env or /admin/secret"
                      value={newUrl} onChange={e => setNewUrl(e.target.value)}
                      className="bg-secondary" onKeyDown={e => e.key === "Enter" && addUrl()} />
                    <Button onClick={addUrl} className="gap-2"><Plus className="h-4 w-4" />Add</Button>
                  </div>
                  {suspiciousURLs.length === 0 && (
                    <p className="text-center text-sm text-muted-foreground py-6">No URL patterns configured.</p>
                  )}
                  <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-3">
                    {suspiciousURLs.map(url => (
                      <div key={url} className="flex items-center justify-between rounded-lg border border-border bg-secondary/30 px-3 py-2">
                        <code className="text-sm truncate">{url}</code>
                        <Button variant="ghost" size="icon" className="h-8 w-8 ml-2 flex-shrink-0"
                          onClick={() => saveURLs(suspiciousURLs.filter(u => u !== url))}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>

      {/* Add Rule Dialog */}
      <Dialog open={addingRule} onOpenChange={setAddingRule}>
        <DialogContent className="bg-card border-border">
          <DialogHeader><DialogTitle>Add Security Rule</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div><Label>Rule name</Label>
              <Input className="mt-1 bg-secondary" placeholder="e.g. Block empty referrer"
                value={newRule.name} onChange={e => setNewRule(p => ({...p,name:e.target.value}))} /></div>
            <div><Label>Description</Label>
              <Input className="mt-1 bg-secondary" placeholder="What this rule does"
                value={newRule.description} onChange={e => setNewRule(p => ({...p,description:e.target.value}))} /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Action</Label>
                <Select value={newRule.action} onValueChange={(v:any) => setNewRule(p => ({...p,action:v}))}>
                  <SelectTrigger className="mt-1 bg-secondary"><SelectValue /></SelectTrigger>
                  <SelectContent className="bg-card border-border">
                    <SelectItem value="block">Block</SelectItem>
                    <SelectItem value="rate-limit">Rate Limit</SelectItem>
                    <SelectItem value="log">Log Only</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div><Label>Threshold</Label>
                <Input type="number" className="mt-1 bg-secondary" value={newRule.threshold}
                  onChange={e => setNewRule(p => ({...p,threshold:Number(e.target.value)||1}))} /></div>
            </div>
            <div className="flex items-center gap-3">
              <Switch checked={newRule.enabled} onCheckedChange={v => setNewRule(p => ({...p,enabled:v}))} />
              <Label>Enable immediately</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddingRule(false)}>Cancel</Button>
            <Button onClick={addRule} disabled={!newRule.name.trim()}>Add Rule</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Rule Dialog */}
      <Dialog open={!!editingRule} onOpenChange={v => !v && setEditingRule(null)}>
        <DialogContent className="bg-card border-border">
          <DialogHeader><DialogTitle>Edit Rule</DialogTitle></DialogHeader>
          {editingRule && (
            <div className="space-y-4 py-2">
              <div><Label>Name</Label>
                <Input className="mt-1 bg-secondary" value={editingRule.name}
                  onChange={e => setEditingRule(p => p && ({...p,name:e.target.value}))} /></div>
              <div><Label>Description</Label>
                <Input className="mt-1 bg-secondary" value={editingRule.description}
                  onChange={e => setEditingRule(p => p && ({...p,description:e.target.value}))} /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Action</Label>
                  <Select value={editingRule.action} onValueChange={(v:any) => setEditingRule(p => p && ({...p,action:v}))}>
                    <SelectTrigger className="mt-1 bg-secondary"><SelectValue /></SelectTrigger>
                    <SelectContent className="bg-card border-border">
                      <SelectItem value="block">Block</SelectItem>
                      <SelectItem value="rate-limit">Rate Limit</SelectItem>
                      <SelectItem value="log">Log Only</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div><Label>Threshold</Label>
                  <Input type="number" className="mt-1 bg-secondary" value={editingRule.threshold}
                    onChange={e => setEditingRule(p => p && ({...p,threshold:Number(e.target.value)||1}))} /></div>
              </div>
              <div className="flex items-center gap-3">
                <Switch checked={editingRule.enabled} onCheckedChange={v => setEditingRule(p => p && ({...p,enabled:v}))} />
                <Label>Rule enabled</Label>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingRule(null)}>Cancel</Button>
            <Button onClick={saveEdit}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
