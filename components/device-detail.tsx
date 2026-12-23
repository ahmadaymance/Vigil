import { Box, Camera, Cpu, Radio, Router, Warehouse, Wifi } from "lucide-react";
import type { Device } from "@/lib/model";
import { elapsed } from "@/lib/format";
import { Badge, Sparkline } from "./ui";

const icons = { Gateway: Router, "Edge sensor": Radio, "IP camera": Camera, Controller: Cpu, "Wireless AP": Wifi, "Access control": Warehouse };
export function DeviceIcon({ device, size = 18 }: { device: Device; size?: number }) {
  const Icon = icons[device.kind as keyof typeof icons] ?? Box;
  return <Icon size={size}/>;
}

export function DeviceDetail({ device, time }: { device: Device; time: number }) {
  return <div className="device-detail">
    <div className="device-identity"><span className={`device-icon ${device.status}`}><DeviceIcon device={device} size={23}/></span><div><h3>{device.name}</h3><p>{device.kind} / {device.segment}</p></div><Badge value={device.status}/></div>
    <dl className="device-facts">
      <div><dt>IP address</dt><dd>{device.ip}</dd></div><div><dt>MAC address</dt><dd>{device.mac}</dd></div>
      <div><dt>Protocol</dt><dd>{device.protocol}</dd></div><div><dt>Last seen</dt><dd>{elapsed(device.seen,time)}</dd></div>
    </dl>
    <div className="device-risk"><span>Risk score</span><strong className="mono">{device.risk} / 100</strong><meter aria-label="Risk score" min={0} max={100} low={30} high={69} optimum={0} value={device.risk}/></div>
    <div className="device-trend"><span>Traffic history</span><Sparkline values={device.history}/></div>
  </div>;
}
