"use client";

import { useState } from "react";
import { Pause, Play, Search, Terminal } from "lucide-react";
import { severities, type Log } from "@/lib/model";
import { clock } from "@/lib/format";
import { useTelemetry } from "./telemetry";
import { Badge, Live, PageHeading, Panel } from "./ui";

export function LiveFeed() {
  const { logs } = useTelemetry();
  const [frozen, setFrozen] = useState<Log[] | null>(null);
  const [severity, setSeverity] = useState("");
  const [query, setQuery] = useState("");
  const visible = (frozen ?? logs).filter(log => (!severity || log.severity === severity) &&
    `${log.source} ${log.message}`.toLowerCase().includes(query.trim().toLowerCase()));
  return <>
    <PageHeading title="Live Feed" description="Watch edge telemetry and operator actions as they arrive.">
      <button className="button" onClick={() => setFrozen(frozen ? null : logs)}>{frozen ? <Play size={15}/> : <Pause size={15}/>} {frozen ? "Resume feed" : "Pause feed"}</button>
    </PageHeading>
    <div className="feed-workspace">
    <aside className="feed-controls">
    <h2>Filter events</h2>
    <div className="panel filter-bar">
      <label className="field-search"><Search size={16}/><input aria-label="Filter logs" placeholder="Filter log message or source" value={query} onChange={event => setQuery(event.target.value)}/></label>
      <select aria-label="Log severity" value={severity} onChange={event => setSeverity(event.target.value)}><option value="">All severities</option>{["info",...severities].map(value => <option key={value} value={value}>{value[0].toUpperCase()+value.slice(1)}</option>)}</select>
      <span className="result-count mono">{visible.length} events</span>
    </div>
    </aside>
    <Panel className="instrument" title="Event stream" subtitle="Newest first · UTC · last 200 events" icon={<Terminal size={17}/>} action={frozen ? <span className="softtag">Paused</span> : <Live>Receiving</Live>}>
      <div className="terminal" tabIndex={0} aria-label="Event stream entries">
        {visible.length ? <ul>{visible.map(log => <li key={log.id}><time dateTime={new Date(log.time).toISOString()}>{clock(log.time)}</time><Badge value={log.severity}/><span className="log-source">{log.source}</span><span>{log.message}</span></li>)}</ul> : <p className="empty">No events match these filters.</p>}
      </div>
    </Panel>
    </div>
  </>;
}
