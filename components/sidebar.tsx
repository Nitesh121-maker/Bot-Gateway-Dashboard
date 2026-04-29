"use client"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  LayoutDashboard, Shield, Globe, FileText, Bell,
  Settings, BarChart3, Key
} from "lucide-react"

const links = [
  { href: "/",                icon: LayoutDashboard, label: "Dashboard" },
  { href: "/bot-detection",   icon: Shield,          label: "Bot Detection" },
  { href: "/ip-intelligence", icon: Globe,           label: "IP Intelligence" },
  { href: "/logs",            icon: FileText,        label: "Traffic Logs" },
  { href: "/alerts",          icon: Bell,            label: "Alerts" },
  { href: "/reports",         icon: BarChart3,       label: "Reports" },
  { href: "/settings",        icon: Settings,        label: "Security Rules" },
  { href: "/licence",         icon: Key,             label: "Licence & Usage" },
]

export function Sidebar() {
  const pathname = usePathname()
  return (
    <aside className="fixed left-0 top-0 h-screen w-64 border-r border-border bg-card flex flex-col z-40">
      <div className="p-6 border-b border-border">
        <div className="flex items-center gap-2">
          <Shield className="h-6 w-6 text-primary" />
          <span className="font-bold text-lg text-foreground">BotGateway</span>
        </div>
        <p className="text-xs text-muted-foreground mt-1">Security Dashboard</p>
      </div>
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {links.map(({ href, icon: Icon, label }) => (
          <Link key={href} href={href}
            className={cn(
              "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
              pathname === href
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground"
            )}>
            <Icon className="h-4 w-4" />
            {label}
          </Link>
        ))}
      </nav>
      <div className="p-4 border-t border-border">
        <p className="text-xs text-muted-foreground">BotGateway v1.0</p>
        <p className="text-xs text-muted-foreground">Protection active</p>
      </div>
    </aside>
  )
}
