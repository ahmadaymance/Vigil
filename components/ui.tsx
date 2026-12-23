import { Radio } from "lucide-react";
import type { DeviceStatus, IncidentStatus, Severity } from "@/lib/model";

export function Live({ children = "Live" }: { children?: React.ReactNode }) {
  return <span className="live"><i />{children}</span>;
}

export function Badge({ value }: { value: Severity | IncidentStatus | DeviceStatus | "info" }) {
  return <span className={`badge ${value}`}><i />{value.replace("-", " ")}</span>;
}

export function PageHeading({ title, description, children }: { title: string; description: string; children?: React.ReactNode }) {
  return <header className="page-heading">
    <div className="page-heading-title">
      <div className="eyebrow"><Radio size={14} /> IoTGuard operations</div>
      <div className="page-title-mask"><h1>{title}</h1></div>
    </div>
    <div className="page-heading-detail">
      <p>{description}</p>
      {children && <div className="heading-actions">{children}</div>}
    </div>
  </header>;
}

export function Panel({ title, subtitle, icon, action, className = "", children }: {
  title: string; subtitle?: string; icon?: React.ReactNode; action?: React.ReactNode; className?: string; children: React.ReactNode;
}) {
  return <section className={`panel ${className}`}><header className="panel-head"><div className="panel-label">{icon && <span className="panel-icon">{icon}</span>}<div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div></div>{action}</header>{children}</section>;
}

export function Sparkline({ values, className }: { values: number[]; className?: string }) {
  const peak = Math.max(...values, 1);
  const points = values.map((value, i) => `${(i * 100) / Math.max(values.length - 1, 1)},${26 - (value * 23) / peak}`).join(" ");
  return <svg aria-hidden="true" viewBox="0 0 100 30" className={className}><polyline points={points} fill="none" stroke="currentColor" strokeWidth="1.6" vectorEffect="non-scaling-stroke" /></svg>;
}
