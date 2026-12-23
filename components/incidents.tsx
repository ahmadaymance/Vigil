"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowUpRight, Check, CircleCheck, Download, ShieldAlert } from "lucide-react";
import { telemetry } from "@/lib/api";
import { scenarioNames } from "@/lib/fixtures";
import { clock, elapsed } from "@/lib/format";
import { severities, type Incident, type IncidentStatus } from "@/lib/model";
import { Dialog } from "./dialog";
import { useTelemetry } from "./telemetry";
import { Badge, PageHeading } from "./ui";

function exportReport(incident: Incident, device: string) {
  const simulated = telemetry.mode === "demo";
  const content = [
    `# ${incident.id} — ${incident.title}`, "", `Source: IoTGuard ${simulated ? "demo" : "live"} telemetry`, "",
    `- Detected: ${new Date(incident.time).toISOString()}`, `- Device: ${device}`, `- Severity: ${incident.severity}`,
    `- Status: ${incident.status}`, `- Type: ${incident.type}`, `- Model confidence: ${incident.confidence}%`, "",
    incident.summary, "", "## Timeline", "",
    ...incident.timeline.map(entry => `- ${new Date(entry.time).toISOString()} — ${entry.text}`), "",
    `## ${simulated ? "Simulated " : ""}SHAP contributions`, "", ...incident.features.map(feature => `- ${feature.name}: ${feature.value}`), "",
  ].join("\n");
  const url = URL.createObjectURL(new Blob([content], { type: "text/markdown;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `${incident.id}-report.md`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function IncidentDetail({ incident, device, close }: { incident: Incident; device: string; close: () => void }) {
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState("");
  async function update(status: Exclude<IncidentStatus, "open">) {
    setPending(true);
    setNotice("");
    try {
      const changed = await telemetry.updateIncident(incident.id, status);
      setNotice(changed ? (status === "resolved" ? "Incident resolved." : "Incident acknowledged.") : "Incident status is already up to date.");
    } catch {
      setNotice("Could not update the incident. Try again.");
    } finally { setPending(false); }
  }
  return <Dialog title={incident.id} close={close} drawer>
    <div className="incident-detail">
      <div className="incident-flags"><Badge value={incident.severity}/><Badge value={incident.status}/><span>{device}</span></div>
      <h3>{incident.title}</h3><p>{incident.summary}</p>
      <div className="incident-actions">
        {incident.status === "open" && <button className="button" disabled={pending} onClick={() => update("acknowledged")}><Check size={15}/> Acknowledge</button>}
        {incident.status !== "resolved" && <button className="button primary" disabled={pending} onClick={() => update("resolved")}><CircleCheck size={15}/> Resolve</button>}
        <button className="button" onClick={() => { exportReport(incident, device); setNotice("Incident report exported."); }}><Download size={15}/> Export report</button>
      </div>
      <p className="action-notice" role="status">{notice}</p>
      <section className="incident-section"><h4>Timeline</h4><ol className="timeline">{incident.timeline.map(entry => <li key={entry.text}><time dateTime={new Date(entry.time).toISOString()}>{clock(entry.time)} UTC</time><span>{entry.text}</span></li>)}</ol></section>
      <section className="incident-section"><div className="shap-head"><h4>SHAP explanation</h4><span className="softtag">{incident.confidence}% confidence</span></div>
        <p>{telemetry.mode === "demo" ? "Simulated feature" : "Feature"} contributions relative to the model baseline. Positive values raise the score.</p>
        <div className="shap-legend"><span>Lower risk</span><span>Higher risk</span></div>
        <ul className="shap-list">{incident.features.map(({ name, value }) => <li key={name}><span>{name}</span><div className="shap-track" aria-hidden="true"><i className={value < 0 ? "negative" : "positive"} style={{width:`${Math.min(Math.abs(value)*100,50)}%`}}/></div><strong className="mono">{value > 0 ? "+" : ""}{value.toFixed(2)}</strong></li>)}</ul>
      </section>
    </div>
  </Dialog>;
}

function IncidentTable() {
  const { incidents, devices, time } = useTelemetry();
  const router = useRouter(), params = useSearchParams();
  const [severity, setSeverity] = useState("");
  const [type, setType] = useState("");
  const [device, setDevice] = useState("");
  const [status, setStatus] = useState("");
  const [previewId, setPreviewId] = useState<string>();
  const selected = incidents.find(item => item.id === params.get("incident"));
  const filtered = incidents.filter(item => (!severity || item.severity === severity) && (!type || item.type === type) && (!device || item.deviceId === device) && (!status || item.status === status));
  const preview = selected ?? filtered.find(item => item.id === previewId) ?? filtered[0];
  const deviceName = (id: string) => devices.find(d => d.id === id)?.name ?? id;
  const open = (id: string) => router.replace(`/incidents?incident=${id}`, {scroll:false});
  return <>
    <PageHeading title="Incidents" description={`${incidents.filter(item => item.status !== "resolved").length} active investigations. Review detections, model signals and response history.`}/>
    <div className="incident-workspace">
    <section className="incident-queue" aria-label="Incident queue">
    <div className="filter-bar panel">
      <select aria-label="Severity" value={severity} onChange={e => setSeverity(e.target.value)}><option value="">All severities</option>{severities.map(value => <option key={value} value={value}>{value[0].toUpperCase()+value.slice(1)}</option>)}</select>
      <select aria-label="Incident type" value={type} onChange={e => setType(e.target.value)}><option value="">All types</option>{scenarioNames.map(value => <option key={value}>{value}</option>)}</select>
      <select aria-label="Incident device" value={device} onChange={e => setDevice(e.target.value)}><option value="">All devices</option>{devices.map(d => <option value={d.id} key={d.id}>{d.name}</option>)}</select>
      <select aria-label="Incident status" value={status} onChange={e => setStatus(e.target.value)}><option value="">All statuses</option><option value="open">Open</option><option value="acknowledged">Acknowledged</option><option value="resolved">Resolved</option></select>
      <span className="result-count mono">{filtered.length} {filtered.length === 1 ? "incident" : "incidents"}</span>
    </div>
    {filtered.length ? <div className="panel table-wrap"><table><thead><tr><th>Detection</th><th>Severity</th><th>Device</th><th>Type</th><th>Detected</th><th>Status</th></tr></thead><tbody>{filtered.map(item => <tr key={item.id}>
      <td><button className="text-button incident-row" onFocus={() => setPreviewId(item.id)} onPointerEnter={() => setPreviewId(item.id)} onClick={() => open(item.id)}><ShieldAlert size={15}/><span><strong>{item.title}</strong><small className="mono">{item.id}</small></span><ArrowUpRight size={13}/></button></td>
      <td><Badge value={item.severity}/></td><td>{deviceName(item.deviceId)}</td><td>{item.type}</td><td className="mono">{elapsed(item.time,time)}</td><td><Badge value={item.status}/></td>
    </tr>)}</tbody></table></div> : <p className="panel empty">No incidents match these filters.</p>}
    </section>
    {preview && <aside className="incident-preview instrument" aria-label="Investigation preview">
      <div className="incident-flags"><Badge value={preview.severity}/><Badge value={preview.status}/><span>{preview.id}</span></div>
      <h2>{preview.title}</h2>
      <p>{preview.summary}</p>
      <dl className="device-facts"><div><dt>Device</dt><dd>{deviceName(preview.deviceId)}</dd></div><div><dt>Model confidence</dt><dd>{preview.confidence}%</dd></div></dl>
      <button className="button" onClick={() => open(preview.id)}>View investigation <ArrowUpRight size={15}/></button>
    </aside>}
    </div>
    {selected && <IncidentDetail key={selected.id} incident={selected} device={deviceName(selected.deviceId)} close={() => router.replace("/incidents", {scroll:false})}/>}
  </>;
}
export function Incidents() { return <Suspense fallback={<PageHeading title="Incidents" description="Loading incident queue…" />}><IncidentTable/></Suspense>; }
