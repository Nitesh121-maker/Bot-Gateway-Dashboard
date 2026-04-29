"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { generateIPHistory } from "@/lib/mock-data"
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts"
import { Lock, Unlock, Clock, Download, Globe, Server, Building, Activity } from "lucide-react"

interface IPDetailModalProps {
  ip: string | null
  open: boolean
  onClose: () => void
}

export function IPDetailModal({ ip, open, onClose }: IPDetailModalProps) {
  const [blockDuration, setBlockDuration] = useState("60")
  const historyData = generateIPHistory(24)

  if (!ip) return null

  const ipDetails = {
    asn: "AS16509",
    isp: "Amazon Web Services",
    country: "United States",
    city: "Ashburn, Virginia",
    firstSeen: "2024-01-15 08:23:45",
    totalHits: 15432,
    blockedHits: 2341,
    urls: [
      { url: "/wp-login.php", hits: 523, lastAccess: "2 min ago" },
      { url: "/xmlrpc.php", hits: 412, lastAccess: "5 min ago" },
      { url: "/admin", hits: 234, lastAccess: "12 min ago" },
      { url: "/.env", hits: 189, lastAccess: "15 min ago" },
      { url: "/api/login", hits: 156, lastAccess: "20 min ago" },
    ],
    userAgents: [
      { ua: "python-requests/2.25.1", percentage: 45 },
      { ua: "curl/7.64.1", percentage: 30 },
      { ua: "Go-http-client/1.1", percentage: 15 },
      { ua: "Empty", percentage: 10 },
    ],
  }

  // Generate heatmap data (hour x day)
  const heatmapData = Array.from({ length: 24 }, (_, hour) => ({
    hour,
    intensity: Math.floor(Math.random() * 100),
  }))

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-card border-border">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <span className="font-mono text-xl">{ip}</span>
            <Badge variant="destructive">Suspicious</Badge>
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="bg-secondary">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="activity">Activity</TabsTrigger>
            <TabsTrigger value="urls">URLs</TabsTrigger>
            <TabsTrigger value="actions">Actions</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4 mt-4">
            <div className="grid gap-4 md:grid-cols-2">
              <Card className="bg-secondary/50 border-border">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Globe className="h-4 w-4 text-primary" />
                    Location
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-lg font-semibold">{ipDetails.country}</p>
                  <p className="text-sm text-muted-foreground">{ipDetails.city}</p>
                </CardContent>
              </Card>

              <Card className="bg-secondary/50 border-border">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Server className="h-4 w-4 text-primary" />
                    ASN
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-lg font-semibold">{ipDetails.asn}</p>
                  <p className="text-sm text-muted-foreground">{ipDetails.isp}</p>
                </CardContent>
              </Card>

              <Card className="bg-secondary/50 border-border">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Building className="h-4 w-4 text-primary" />
                    ISP
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-lg font-semibold">{ipDetails.isp}</p>
                  <p className="text-sm text-muted-foreground">Cloud Provider</p>
                </CardContent>
              </Card>

              <Card className="bg-secondary/50 border-border">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Activity className="h-4 w-4 text-primary" />
                    Statistics
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-lg font-semibold">{ipDetails.totalHits.toLocaleString()} hits</p>
                  <p className="text-sm text-muted-foreground">{ipDetails.blockedHits.toLocaleString()} blocked</p>
                </CardContent>
              </Card>
            </div>

            {/* User Agents */}
            <Card className="bg-secondary/50 border-border">
              <CardHeader>
                <CardTitle className="text-sm">User Agents Used</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {ipDetails.userAgents.map((ua) => (
                    <div key={ua.ua} className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span className="font-mono text-muted-foreground">{ua.ua}</span>
                        <span>{ua.percentage}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-secondary">
                        <div className="h-2 rounded-full bg-primary" style={{ width: `${ua.percentage}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="activity" className="space-y-4 mt-4">
            {/* 24-hour Activity Chart */}
            <Card className="bg-secondary/50 border-border">
              <CardHeader>
                <CardTitle className="text-sm">24-Hour Activity</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={historyData}>
                    <XAxis dataKey="hour" stroke="#525252" fontSize={10} tickFormatter={(v) => `${v}:00`} />
                    <YAxis stroke="#525252" fontSize={10} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#141414",
                        border: "1px solid #262626",
                        borderRadius: "8px",
                        color: "#fafafa",
                      }}
                    />
                    <Bar dataKey="hits" fill="#3b82f6" radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Activity Heatmap */}
            <Card className="bg-secondary/50 border-border">
              <CardHeader>
                <CardTitle className="text-sm">Hourly Heatmap</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-12 gap-1">
                  {heatmapData.map((item) => (
                    <div
                      key={item.hour}
                      className="aspect-square rounded-sm"
                      style={{
                        backgroundColor: `rgba(59, 130, 246, ${item.intensity / 100})`,
                      }}
                      title={`${item.hour}:00 - ${item.intensity} hits`}
                    />
                  ))}
                </div>
                <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                  <span>00:00</span>
                  <span>12:00</span>
                  <span>23:00</span>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="urls" className="mt-4">
            <Card className="bg-secondary/50 border-border">
              <CardHeader>
                <CardTitle className="text-sm">URLs Accessed</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow className="border-border">
                      <TableHead className="text-muted-foreground">URL</TableHead>
                      <TableHead className="text-muted-foreground">Hits</TableHead>
                      <TableHead className="text-muted-foreground">Last Access</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {ipDetails.urls.map((url) => (
                      <TableRow key={url.url} className="border-border">
                        <TableCell className="font-mono text-sm">{url.url}</TableCell>
                        <TableCell>{url.hits}</TableCell>
                        <TableCell className="text-muted-foreground">{url.lastAccess}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="actions" className="space-y-4 mt-4">
            <Card className="bg-secondary/50 border-border">
              <CardHeader>
                <CardTitle className="text-sm">IP Decision Tools</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <Button variant="destructive" className="w-full gap-2" onClick={onClose}>
                    <Lock className="h-4 w-4" />
                    Block Permanently
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full gap-2 text-success border-success hover:bg-success/10 bg-transparent"
                    onClick={onClose}
                  >
                    <Unlock className="h-4 w-4" />
                    Whitelist IP
                  </Button>
                </div>

                <div className="space-y-2">
                  <Label>Block for X minutes</Label>
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      value={blockDuration}
                      onChange={(e) => setBlockDuration(e.target.value)}
                      className="bg-secondary"
                    />
                    <Button variant="outline" className="gap-2 bg-transparent">
                      <Clock className="h-4 w-4" />
                      Temporary Block
                    </Button>
                  </div>
                </div>

                <Button variant="outline" className="w-full gap-2 bg-transparent">
                  <Download className="h-4 w-4" />
                  Export IP Activity
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}
