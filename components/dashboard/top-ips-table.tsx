"use client"
import { useState, useEffect, useCallback } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { api, type ThreatEntry } from "@/lib/api"
import { Lock, Unlock, Eye, MoreHorizontal } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

const FLAGS: Record<string, string> = { US:"🇺🇸", CN:"🇨🇳", RU:"🇷🇺", DE:"🇩🇪", BR:"🇧🇷", IN:"🇮🇳", GB:"🇬🇧", FR:"🇫🇷", JP:"🇯🇵", KR:"🇰🇷" }

export function TopIPsTable({ onViewIP, limit = 10 }: { onViewIP?: (ip: string) => void; limit?: number }) {
  const [threats, setThreats] = useState<ThreatEntry[]>([])
  const { toast } = useToast()

  const load = useCallback(async () => {
    try { setThreats(await api.threats()) } catch {}
  }, [])

  useEffect(() => { load(); const t = setInterval(load, 5000); return () => clearInterval(t) }, [load])

  const handleBan = async (ip: string) => {
    await api.ipBan(ip)
    toast({ title: "IP Banned", description: ip })
    load()
  }
  const handleUnban = async (ip: string) => {
    await api.ipUnban(ip)
    toast({ title: "IP Unbanned", description: ip })
    load()
  }

  const displayed = threats.slice(0, limit)

  return (
    <Card className="bg-card border-border">
      <CardHeader><CardTitle>Top Suspicious IPs</CardTitle></CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow className="border-border">
              <TableHead className="text-muted-foreground">IP Address</TableHead>
              <TableHead className="text-muted-foreground">Score</TableHead>
              <TableHead className="text-muted-foreground">Last Seen</TableHead>
              <TableHead className="text-muted-foreground">Status</TableHead>
              <TableHead className="text-muted-foreground">Reason</TableHead>
              <TableHead className="text-muted-foreground text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {displayed.map((item) => (
              <TableRow key={item.ip} className="border-border hover:bg-secondary/50">
                <TableCell className="font-mono text-sm">{item.ip}</TableCell>
                <TableCell className="font-semibold text-destructive">{item.score}</TableCell>
                <TableCell className="text-muted-foreground">{item.last_seen}</TableCell>
                <TableCell>
                  {item.status === "blocked" ? <Badge variant="destructive">Blocked</Badge>
                   : item.status === "rate-limited" ? <Badge className="bg-warning text-warning-foreground">Rate Limited</Badge>
                   : <Badge className="bg-warning/50 text-warning-foreground">Suspicious</Badge>}
                </TableCell>
                <TableCell className="text-sm text-muted-foreground max-w-[150px] truncate">{item.reason}</TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="bg-card border-border">
                      <DropdownMenuItem onClick={() => handleBan(item.ip)} className="text-destructive focus:text-destructive">
                        <Lock className="mr-2 h-4 w-4" />Block IP
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleUnban(item.ip)} className="text-success focus:text-success">
                        <Unlock className="mr-2 h-4 w-4" />Unban IP
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => onViewIP?.(item.ip)}>
                        <Eye className="mr-2 h-4 w-4" />View Details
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
