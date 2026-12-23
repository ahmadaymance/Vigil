"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowUpRight, Boxes, Grid2X2, List, Search } from "lucide-react";
import { elapsed } from "@/lib/format";
import { useTelemetry } from "./telemetry";
import { Badge, PageHeading, Sparkline } from "./ui";
import { DeviceDetail, DeviceIcon } from "./device-detail";
import { Dialog } from "./dialog";

function Inventory() {
  const { devices, time } = useTelemetry();
  const router = useRouter(), search = useSearchParams();
  const selected = devices.find(d => d.id === search.get("device"));
  const [layout, setLayout] = useState<"grid" | "list">("grid");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const filtered = devices.filter(d => (status === "all" || status === d.status) &&
    `${d.name} ${d.ip} ${d.mac} ${d.segment} ${d.kind}`.toLowerCase().includes(query.trim().toLowerCase()));
  const inspect = (id: string) => router.replace(`/devices?device=${id}`, { scroll:false });
  return <>
    <PageHeading title="Devices" description={`${devices.length} monitored devices across ${new Set(devices.map(device => device.segment)).size} network segments.`}/>
    <div className="filter-bar panel">
      <label className="field-search"><Search size={16}/><input aria-label="Find devices" placeholder="Search hostname, IP or MAC" value={query} onChange={event => setQuery(event.target.value)}/></label>
      <select aria-label="Device status" value={status} onChange={event => setStatus(event.target.value)}><option value="all">All statuses</option><option value="online">Online</option><option value="at-risk">At risk</option><option value="offline">Offline</option></select>
      <span className="result-count mono">{filtered.length} {filtered.length === 1 ? "device" : "devices"}</span>
      <div className="segments" aria-label="Device layout"><button aria-label="Grid view" aria-pressed={layout === "grid"} onClick={() => setLayout("grid")}><Grid2X2 size={16}/></button><button aria-label="List view" aria-pressed={layout === "list"} onClick={() => setLayout("list")}><List size={17}/></button></div>
    </div>
    {!filtered.length ? <p className="panel empty">No devices match these filters.</p> : layout === "grid" ?
      <div className="device-grid">{filtered.map(d => <article className="panel device-card" key={d.id}>
        <div className="device-identity"><span className={`device-icon ${d.status}`}><DeviceIcon device={d}/></span><div><h3>{d.name}</h3><p>{d.kind} / {d.segment}</p></div><Badge value={d.status}/></div>
        <dl className="device-facts"><div><dt>IP</dt><dd>{d.ip}</dd></div><div><dt>MAC</dt><dd>{d.mac}</dd></div><div><dt>Last seen</dt><dd>{elapsed(d.seen,time)}</dd></div><div><dt>Risk</dt><dd>{d.risk} / 100</dd></div></dl>
        <div className="device-card-foot"><Sparkline values={d.history}/><button className="text-button" onClick={() => inspect(d.id)} aria-label={`Inspect ${d.name}`}>Inspect <ArrowUpRight size={14}/></button></div>
      </article>)}</div> :
      <div className="panel table-wrap"><table><thead><tr><th>Device</th><th>Status</th><th>IP</th><th>MAC</th><th>Risk</th><th>Last seen</th><th>Traffic</th></tr></thead><tbody>{filtered.map(d => <tr key={d.id}><td><button className="text-button" onClick={() => inspect(d.id)}>{d.name} <ArrowUpRight size={13}/></button></td><td><Badge value={d.status}/></td><td className="mono">{d.ip}</td><td className="mono">{d.mac}</td><td>{d.risk}/100</td><td>{elapsed(d.seen,time)}</td><td><Sparkline className="table-spark" values={d.history}/></td></tr>)}</tbody></table></div>}
    {selected && <Dialog title="Device details" close={() => router.replace("/devices", { scroll:false })} drawer><DeviceDetail device={selected} time={time}/></Dialog>}
  </>;
}
export function Devices() { return <Suspense fallback={<PageHeading title="Devices" description="Loading device inventory…" />}><Inventory/></Suspense>; }
