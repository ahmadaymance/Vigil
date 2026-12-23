"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowUpRight, AudioLines, ChartNoAxesCombined, ChartPie, ShieldAlert } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Line, LineChart, Pie, PieChart, Tooltip, XAxis, YAxis } from "recharts";
import { clock } from "@/lib/format";
import { scenarioNames } from "@/lib/fixtures";
import { severities, type Severity } from "@/lib/model";
import { useTelemetry } from "./telemetry";
import { PageHeading, Panel } from "./ui";

const tones: Record<Severity, string> = { critical:"var(--red)", high:"#ff9a73", medium:"var(--amber)", low:"var(--blue)" };
const colors = ["var(--cyan)", "var(--blue)", "var(--amber)", "var(--green)", "var(--red)"];
const tooltip = { background:"var(--panel)", borderColor:"var(--line)", fontSize:11 };
const tick = { fill:"var(--muted)", fontSize:10 };
const ranges = [{"label":"15m","minutes":15},{"label":"1h","minutes":60},{"label":"24h","minutes":1440}];

export function Analytics() {
  const { incidents, devices, time } = useTelemetry();
  const [range, setRange] = useState(60);
  const tracked = useMemo(() => {
    const step = range / 6 * 60000;
    const end = Math.floor(time / step + 1) * step;
    const start = time - range * 60000;
    const recent = incidents.filter(i => i.time >= start && i.time <= time);
    const buckets = Array.from({ length: 7 }, (_, i) => ({ label:clock(end - (7-i) * step,false), critical:0, high:0, medium:0, low:0 }));
    recent.forEach(i => {
      const index = Math.floor((i.time - (end - 7 * step)) / step);
      if (buckets[index]) buckets[index][i.severity]++;
    });
    return { buckets, types:scenarioNames.map(name => ({ name, count:recent.filter(i => i.type === name).length })) };
  }, [incidents, time, range]);
  const talkers = devices.map(device => ({device, rate:device.history.at(-1) ?? 0})).sort((a,b) => b.rate - a.rate);
  const total = talkers.reduce((sum, item) => sum + item.rate, 0);
  const protocols = Object.entries(talkers.reduce<Record<string,number>>((groups, {device,rate}) => {
    groups[device.protocol] = (groups[device.protocol] ?? 0) + rate;
    return groups;
  }, {})).sort(([a],[b]) => a.localeCompare(b)).map(([name,value], index) => ({ name, value, fill:colors[index % colors.length] }));
  return <>
    <PageHeading title="Analytics" description="Compare detection patterns and live traffic across the device fleet."/>
    <div className="dashboard-grid analytics-grid">
      <Panel className="instrument analytics-lead" title="Severity trend" subtitle="Detected incidents by time bucket · UTC" icon={<ChartNoAxesCombined size={17}/>}
        action={<div className="segments" aria-label="Analytics time range">{ranges.map(item => <button key={item.label} aria-pressed={range === item.minutes} onClick={() => setRange(item.minutes)}>{item.label}</button>)}</div>}>
        <div className="trend-legend">{severities.map(severity => <span key={severity}><i style={{background:tones[severity]}}/>{severity}</span>)}</div>
        <div className="analytics-chart"><LineChart data={tracked.buckets} responsive style={{width:"100%",height:"100%"}} margin={{top:9,right:17,bottom:5,left:2}}>
          <CartesianGrid vertical={false} stroke="var(--line)" strokeDasharray="3 4"/><XAxis dataKey="label" tick={tick} tickLine={false} axisLine={false}/><YAxis width={30} tick={tick} allowDecimals={false} tickLine={false} axisLine={false}/><Tooltip contentStyle={tooltip}/>
          {severities.map(severity => <Line key={severity} type="linear" dataKey={severity} stroke={tones[severity]} strokeWidth={2} dot={false} isAnimationActive={false}/>)}
        </LineChart></div>
      </Panel>
      <Panel title="Attack types" subtitle="Detection counts for the selected window" icon={<ShieldAlert size={17}/>}>
        <div className="analytics-chart type-chart"><BarChart data={tracked.types} layout="vertical" responsive style={{width:"100%",height:"100%"}} margin={{top:9,right:20,bottom:5,left:7}}>
          <CartesianGrid horizontal={false} stroke="var(--line)" strokeDasharray="3 4"/><XAxis type="number" allowDecimals={false} tick={tick} axisLine={false} tickLine={false}/><YAxis type="category" dataKey="name" width={83} tick={tick} axisLine={false} tickLine={false}/><Tooltip contentStyle={tooltip} cursor={{fill:"var(--line)"}}/><Bar dataKey="count" name="Incidents" fill="var(--cyan)" radius={[0,4,4,0]} barSize={15} isAnimationActive={false}/>
        </BarChart></div>
      </Panel>
      <Panel title="Top talkers" subtitle="Latest device throughput · Mbps" icon={<AudioLines size={17}/>}>
        <ol className="talkers">{talkers.slice(0,5).map(({device,rate},index) => <li key={device.id}>
          <span className="mono talk-rank">{String(index+1).padStart(2,"0")}</span><Link href={`/devices?device=${device.id}`} className="text-button">{device.name}<ArrowUpRight size={12}/></Link>
          <div className="health-bar online"><span style={{width:`${rate / Math.max(talkers[0]?.rate ?? 0,1)*100}%`}}/></div><strong className="mono">{rate}</strong>
        </li>)}</ol>
      </Panel>
      <Panel title="Protocol breakdown" subtitle="Share of latest device throughput" icon={<ChartPie size={17}/>}>
        <div className="protocol-layout">
          <div className="protocol-chart"><PieChart responsive style={{width:"100%",height:"100%"}}>
            <Pie data={protocols} dataKey="value" nameKey="name" innerRadius="57%" outerRadius="82%" paddingAngle={2} stroke="none" isAnimationActive={false}/>
            <Tooltip contentStyle={tooltip}/>
          </PieChart><div className="donut-total"><strong>{total}</strong><span>Mbps</span></div></div>
          <ul className="protocol-legend">{protocols.map(item => <li key={item.name}><i style={{background:item.fill}}/><span>{item.name}</span><strong className="mono">{total ? Math.round(item.value / total * 100) : 0}%</strong></li>)}</ul>
        </div>
      </Panel>
    </div>
  </>;
}
