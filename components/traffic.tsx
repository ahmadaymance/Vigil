"use client";

import { useMemo, useState } from "react";
import { Activity } from "lucide-react";
import { Area, AreaChart, CartesianGrid, Tooltip, XAxis, YAxis } from "recharts";
import { clock } from "@/lib/format";
import type { Point } from "@/lib/model";
import { Panel } from "./ui";

const windows = [5, 15, 30] as const;
export function Traffic({ points }: { points: Point[] }) {
  const [minutes, setMinutes] = useState<number>(30);
  const latest = points.at(-1)!;
  const data = useMemo(() => points.filter(point => point.time >= latest.time - minutes * 60000), [points, minutes, latest.time]);
  return <Panel className="instrument" title="Live traffic" subtitle="Aggregate throughput across all segments" icon={<Activity size={18}/>} action={<div className="segments" aria-label="Traffic window">{windows.map(window => <button key={window} aria-pressed={minutes === window} onClick={() => setMinutes(window)}>{window}m</button>)}</div>}>
    <div className="chart-meta"><span><i/> Inbound</span><span><i/> Outbound</span><span>Mbps</span></div>
    <div className="traffic-chart">
      <AreaChart data={data} responsive style={{ width:"100%", height:"100%" }} margin={{ top: 8, right: 14, bottom: 1, left: 0 }}>
        <defs><linearGradient id="inbound-fill" x1="0" x2="0" y1="0" y2="1"><stop stopColor="var(--cyan)" stopOpacity=".28"/><stop offset="100%" stopColor="var(--cyan)" stopOpacity=".015"/></linearGradient></defs>
        <CartesianGrid vertical={false} stroke="var(--line)" strokeDasharray="3 4" />
        <XAxis dataKey="time" type="number" scale="time" domain={[latest.time - minutes * 60000, latest.time]} allowDataOverflow tickFormatter={value => clock(value, false)} tickLine={false} axisLine={false} minTickGap={32} tick={{ fill:"var(--muted)", fontSize:10 }} />
        <YAxis width={36} tickCount={5} tickLine={false} axisLine={false} tick={{ fill:"var(--muted)", fontSize:10 }} />
        <Tooltip labelFormatter={value => typeof value === "number" ? `${clock(value)} UTC` : value} contentStyle={{ background:"var(--panel)", borderColor:"var(--line)", fontSize:12 }} />
        <Area type="linear" dataKey="inbound" name="Inbound Mbps" stroke="var(--cyan)" strokeWidth={2} fill="url(#inbound-fill)" isAnimationActive={false} />
        <Area type="linear" dataKey="outbound" name="Outbound Mbps" stroke="var(--blue)" strokeWidth={1.4} fill="transparent" isAnimationActive={false} />
      </AreaChart>
    </div>
  </Panel>;
}
