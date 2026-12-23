"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Network, Pause, Play, Radio } from "lucide-react";
import { useTelemetry } from "./telemetry";
import { Badge, PageHeading, Panel } from "./ui";
import { DeviceDetail, DeviceIcon } from "./device-detail";

const coords: Record<string, [number, number]> = {
  edge: [48,48], pi: [48,17], cam: [17,28], cam2: [17,55], plc: [20,80], temp: [49,82], ap: [78,28], door: [82,53], hvac: [79,80],
};
const zones = ["All segments", "Core", "Cameras", "Industrial", "Facilities"];

export function Topology() {
  const { devices, links, time } = useTelemetry();
  const [selected, select] = useState<string>();
  const [segment, setSegment] = useState(zones[0]);
  const [paused, setPaused] = useState(false);
  const device = devices.find(d => d.id === selected) ?? devices[0];
  const positions = new Map(devices.map((item, index) => {
    const angle = (index - 1) * 2 * Math.PI / Math.max(1, devices.length - 1) - Math.PI / 2;
    const fallback = index === 0 ? [50,50] : [50 + Math.cos(angle)*34, 48 + Math.sin(angle)*30];
    return [item.id, coords[item.id] ?? fallback];
  }));
  const availableZones = [...new Set([...zones.slice(0,1), ...devices.map(item => item.segment)])];
  return <>
    <PageHeading title="Topology" description="Inspect device links and packet movement across the monitored network.">
      <button className="button" onClick={() => setPaused(!paused)}>{paused ? <Play size={15}/> : <Pause size={15}/>} {paused ? "Resume packet flow" : "Pause packet flow"}</button>
    </PageHeading>
    <div className="topology-layout">
      <Panel className="instrument topology-graph" title="Network graph" subtitle={`${devices.length} nodes · ${links.length} links`} icon={<Network size={17}/>} action={<select aria-label="Topology segment" value={segment} onChange={event => setSegment(event.target.value)}>{availableZones.map(zone => <option key={zone}>{zone}</option>)}</select>}>
        <div className={`topology-stage ${paused ? "flow-paused" : ""}`}>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {links.map(({source,target},i) => {
              const destination = positions.get(target), origin = positions.get(source);
              const d = devices.find(item => item.id === target);
              if (!destination || !origin || !d) return null;
              const [x,y] = destination, [rx,ry] = origin;
              const mid = (rx+x)/2;
              const path = `M${rx} ${ry} C${mid} ${ry},${mid} ${y},${x} ${y}`;
              const muted = segment !== zones[0] && d.segment !== segment;
              return <g key={`${source}/${target}`} className={`topology-link ${d.status} ${muted ? "faded" : ""}`}>
                <path d={path} className="topology-base" vectorEffect="non-scaling-stroke"/>
                {d.status !== "offline" && <path d={path} className="topology-packet" vectorEffect="non-scaling-stroke" pathLength={100} style={{animationDelay:`${-i * .49}s`}}/>}
              </g>;
            })}
          </svg>
          {devices.map(d => {
            const [x,y] = positions.get(d.id)!;
            const muted = segment !== zones[0] && d.segment !== segment && d.id !== "edge";
            return <button key={d.id} type="button" aria-pressed={device?.id === d.id} onClick={() => select(d.id)}
              className={`graph-node ${d.status} ${muted ? "faded" : ""}`} style={{left:`${x}%`,top:`${y}%`}}>
              <span className="node-glyph"><DeviceIcon device={d} size={20}/></span><span className="node-name">{d.name}</span>
            </button>;
          })}
        </div>
        <div className="graph-legend"><Badge value="online"/><Badge value="at-risk"/><Badge value="offline"/><span>{paused ? "Packets paused" : "Packet flow active"}</span></div>
      </Panel>
      <Panel className="topology-inspector" title="Device inspector" subtitle="Select a node to inspect its telemetry" icon={<Radio size={17}/>}>
        {device ? <DeviceDetail device={device} time={time}/> : <p className="empty">Select a device.</p>}
        <Link className="panel-foot" href={device ? `/devices?device=${device.id}` : "/devices"}>Open device inventory <ArrowUpRight size={15}/></Link>
      </Panel>
    </div>
  </>;
}
