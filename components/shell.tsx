"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, Aperture, AudioLines, Boxes, ChartNoAxesCombined, ChevronRight, CircleHelp, Network, Radio, ShieldAlert, Terminal } from "lucide-react";
import { MotionConfig, motion } from "motion/react";
import { useTelemetry } from "./telemetry";
import { Live } from "./ui";
import { clock } from "@/lib/format";

export const futureNavigation = {
  topology: { href: "/topology", label: "Topology", icon: Network },
  devices: { href: "/devices", label: "Devices", icon: Boxes },
  incidents: { href: "/incidents", label: "Incidents", icon: ShieldAlert },
  analytics: { href: "/analytics", label: "Analytics", icon: ChartNoAxesCombined },
  feed: { href: "/live-feed", label: "Live Feed", icon: Terminal },
};
const navigation = [
  { href: "/", label: "Command Centre", icon: Activity },
  futureNavigation.topology,
  futureNavigation.incidents,
  futureNavigation.devices,
  futureNavigation.feed,
];

export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { time } = useTelemetry();
  const current = navigation.find(item => item.href === pathname);
  return <MotionConfig reducedMotion="user">
    <a className="skip" href="#main">Skip to content</a>
    <div className="shell">
      <aside className="rail">
        <Link href="/" className="brand"><span className="brand-mark"><Aperture size={27} strokeWidth={1.6}/></span><span>VIGILITH<small>SECURITY OPERATIONS</small></span></Link>
        <nav aria-label="Operations"><span className="nav-label">Workspace</span>{navigation.map(({href, label, icon: Icon}) => <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}><Icon size={17}/><span>{label}</span>{pathname === href && <ChevronRight size={13} className="nav-arrow"/>}</Link>)}</nav>
        <div className="rail-foot"><div className="engine"><Radio size={18}/><div><strong>IoTGuard Engine</strong><small><i /> Simulated telemetry</small></div></div><span className="rail-note"><CircleHelp size={12}/> Operator console <AudioLines size={13}/></span></div>
      </aside>
      <div className="workspace">
        <header className="topbar"><div className="crumb"><span>Workspace</span><ChevronRight size={13}/><strong>{current?.label ?? "Operations"}</strong></div><div className="top-actions"><span className="utc"><span>UTC</span> {clock(time)}</span><Live>Demo mode</Live></div></header>
        <main id="main" tabIndex={-1}><motion.div key={pathname} initial={{ opacity: 0, y: 7 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .28 }}>{children}</motion.div></main>
        <footer className="site-foot"><span>Vigilith / IoTGuard</span><span>Synthetic telemetry • UTC</span></footer>
      </div>
    </div>
  </MotionConfig>;
}
