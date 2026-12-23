"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Aperture, AudioLines, ChevronRight, Radio } from "lucide-react";
import { MotionConfig, motion } from "motion/react";
import { useTelemetry } from "./telemetry";
import { Live } from "./ui";
import { OperatorTools } from "./operator-tools";
import { clock } from "@/lib/format";
import { navigation } from "@/lib/navigation";
import { telemetry } from "@/lib/api";

export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { time } = useTelemetry();
  const current = navigation.find(item => item.href === pathname);
  const demo = telemetry.mode === "demo";
  return <MotionConfig reducedMotion="user">
    <a className="skip" href="#main">Skip to content</a>
    <div className="shell">
      <aside className="rail">
        <Link href="/" className="brand"><span className="brand-mark"><Aperture size={27} strokeWidth={1.6}/></span><span>VIGILITH<small>SECURITY OPERATIONS</small></span></Link>
        <nav aria-label="Operations"><span className="nav-label">Workspace</span>{navigation.map(({href, label, icon: Icon}) => <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}><Icon size={17}/><span>{label}</span>{pathname === href && <ChevronRight size={13} className="nav-arrow"/>}</Link>)}</nav>
        <div className="rail-foot"><div className="engine"><Radio size={18}/><div><strong>IoTGuard Engine</strong><small><i /> {demo ? "Simulated telemetry" : "Live telemetry"}</small></div></div><span className="rail-note">Operator console <AudioLines size={13}/></span></div>
      </aside>
      <div className="workspace">
        <header className="topbar"><div className="crumb"><span>Workspace</span><ChevronRight size={13}/><strong>{current?.label ?? "Operations"}</strong></div><div className="top-actions"><span className="utc"><span>UTC</span> {clock(time)}</span><Live>{demo ? "Demo mode" : "Live mode"}</Live><OperatorTools/></div></header>
        <main id="main" tabIndex={-1}><motion.div key={pathname} initial={{ opacity: 0, y: 7 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .28 }}>{children}</motion.div></main>
        <footer className="site-foot"><span>Vigilith / IoTGuard</span><span>{demo ? "Synthetic telemetry" : "IoTGuard telemetry"} • UTC</span></footer>
      </div>
    </div>
  </MotionConfig>;
}
