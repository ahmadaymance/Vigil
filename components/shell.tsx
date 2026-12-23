"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ScanLine } from "lucide-react";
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
  const demo = telemetry.mode === "demo";
  return <MotionConfig reducedMotion="user">
    <a className="skip" href="#main">Skip to content</a>
    <div className="shell">
      <header className="masthead">
        <div className="mast-primary">
          <Link href="/" className="brand">
            <span className="brand-mark"><ScanLine size={19} strokeWidth={1.8}/></span>
            <span>Vigil</span>
          </Link>
          <div className="mast-context"><strong>Security operations</strong><span>IoTGuard network</span></div>
          <div className="mast-tools"><OperatorTools/></div>
        </div>
        <div className="mast-secondary">
          <nav className="mast-nav" aria-label="Operations">{navigation.map(({href, label, icon: Icon}) =>
            <Link href={href} key={href} aria-current={pathname === href ? "page" : undefined}><Icon size={14}/>{label}</Link>
          )}</nav>
          <div className="mast-status"><Live>{demo ? "Demo mode" : "Live mode"}</Live><span className="utc"><span>UTC</span> {clock(time)}</span></div>
        </div>
      </header>
      <main id="main" tabIndex={-1}>
        <motion.div key={pathname} initial={{ opacity: 0, y: 9 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .38, ease: [.22,1,.36,1] }}>{children}</motion.div>
      </main>
      <footer className="site-foot"><span>Vigil / IoTGuard</span><span>{demo ? "Synthetic telemetry" : "IoTGuard telemetry"} • UTC</span></footer>
    </div>
  </MotionConfig>;
}
