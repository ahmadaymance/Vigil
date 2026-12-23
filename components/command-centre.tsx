"use client";

import { Activity, ArrowDownLeft, ArrowUpRight, AudioLines, Globe2, Radar, Radio, Server, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { motion } from "motion/react";
import { useTelemetry } from "./telemetry";
import { Badge, Live, Panel, Sparkline } from "./ui";
import { Traffic } from "./traffic";
import { ThreatMap } from "./threat-map";
import { elapsed } from "@/lib/format";
import { telemetry } from "@/lib/api";

export function CommandCentre() {
  const { incidents, devices, traffic, time, sensor } = useTelemetry();
  const open = incidents.filter(i => i.status !== "resolved");
  const online = devices.filter(d => d.status !== "offline").length;
  const origins = new Set(open.filter(i => i.coordinates).map(i => i.origin)).size;
  const latest = traffic.at(-1)!;
  const dayStart = Math.floor(time / 86400000) * 86400000;
  const cards = [
    { label: "Devices online", value: online, unit: `/ ${devices.length}`, icon: Server, detail: `${devices.length - online} offline`, color: "cyan", values: traffic.map(p => p.outbound).slice(-20) },
    { label: "Alerts today", value: incidents.filter(i => i.time >= dayStart).length, unit: "", icon: ShieldAlert, detail: `${open.filter(i => i.severity === "critical").length} critical active`, color: "red", values: [0,0,1,1,1,1,2,2,2,2,3,3,3,4,4] },
    { label: "Anomaly score", value: (Math.max(...devices.map(d => d.risk)) / 100).toFixed(2), unit: "/ 1", icon: Radar, detail: "Peak device risk", color: "amber", values: devices.map(d => d.risk) },
    { label: "Network traffic", value: latest.inbound, unit: "Mbps", icon: AudioLines, detail: `${latest.outbound} Mbps outbound`, color: "cyan", values: traffic.map(p => p.inbound).slice(-20) },
  ];
  return <>
    <div className="command-hero">
      <div className="command-intro">
        <div className="eyebrow"><Radio size={14}/> IoTGuard operations</div>
        <div className="page-title-mask"><h1>Command <span>Centre</span></h1></div>
        <p>Monitor your edge fleet, follow unusual traffic, and investigate IoTGuard detections as they arrive.</p>
        <div className="command-links">
          <Link className="button primary" href="/incidents">Review incidents <ArrowUpRight size={15}/></Link>
          <Link className="button" href="/topology">View topology <ArrowUpRight size={15}/></Link>
        </div>
      </div>
      <Panel className="command-map" title="Threat map" subtitle={telemetry.mode === "demo" ? "Reported origins in the simulation" : "Reported incident origins"} icon={<Globe2 size={18}/>} action={<Live>Stream active</Live>}>
        <ThreatMap incidents={open} sensor={sensor}/>
      </Panel>
    </div>
    <div className="command-section"><h2>Network overview</h2><span className="mono">{origins} {origins === 1 ? "origin" : "origins"} / {open.length} active {open.length === 1 ? "incident" : "incidents"}</span></div>
    <div className="metric-grid">{cards.map(({ label, value, unit, icon: Icon, detail, color, values }, index) => <motion.section className={`metric ${color}`} key={label} initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={{duration:.32,delay:.08+index*.045}}>
      <div className="metric-label"><Icon size={15}/>{label}</div><div className="metric-value">{value}<small>{unit}</small></div><div className="metric-detail">{label === "Network traffic" ? <ArrowDownLeft size={13}/> : <i/>}{detail}</div><Sparkline values={values} className="metric-spark"/>
    </motion.section>)}</div>
    <div className="dashboard-grid command-readouts">
      <Traffic points={traffic}/>
      <Panel title="Latest incidents" subtitle="Detections ranked by recency" icon={<ShieldAlert size={18}/>} action={<Link className="text-button" href="/incidents">View all <ArrowUpRight size={13}/></Link>}>
        <ul className="activity-list">{incidents.slice(0,4).map(incident => <li key={incident.id}><Link className="activity-link" href={`/incidents?incident=${incident.id}`}><span className={`row-symbol ${incident.severity}`}><ShieldAlert size={16}/></span><span className="row-text"><strong>{incident.title}</strong><small>{devices.find(d => d.id === incident.deviceId)?.name} <span>·</span> {elapsed(incident.time,time)}</small></span><Badge value={incident.severity}/></Link></li>)}</ul>
      </Panel>
      <Panel className="command-health" title="Device health" subtitle="Fleet status across monitored segments" icon={<Activity size={18}/>}>
        <ul className="activity-list">{(["online", "at-risk", "offline"] as const).map(status => {
          const count = devices.filter(d => d.status === status).length;
          return <li key={status}><Badge value={status}/><div className={`health-bar ${status}`}><span style={{width:`${count / devices.length * 100}%`}}/></div><strong className="mono">{count}</strong></li>;
        })}</ul><Link className="panel-foot" href="/devices"><span>View {devices.length} monitored devices</span><ArrowUpRight size={14}/></Link>
      </Panel>
    </div>
  </>;
}
