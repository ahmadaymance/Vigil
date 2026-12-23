import { MapPin } from "lucide-react";
import type { Incident } from "@/lib/model";

const origins: Record<string, [number, number]> = {
  Dallas: [-96.8, 32.8], Frankfurt: [8.68, 50.11], Singapore: [103.82, 1.35], "São Paulo": [-46.63, -23.55],
};
const project = (longitude: number, latitude: number) => [(longitude + 180) / 360 * 540, (83 - latitude) / 143 * 237];
const target = project(32.85, 39.93);

export function ThreatMap({ incidents }: { incidents: Incident[] }) {
  const sites = [...new Set(incidents.map(i => i.origin))];
  return <>
    <div className="map-stage">
      <svg viewBox="0 0 540 237" role="img" aria-label={`Simulated incident origins: ${sites.join(", ") || "none"}`}>
        <defs><pattern id="map-grid" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M 30 0 L 0 0 0 30" fill="none" stroke="var(--line)" strokeWidth=".8" opacity=".65"/></pattern></defs>
        <rect width="540" height="237" fill="url(#map-grid)"/>
        <image href="/land-dots.svg" width="540" height="237" className="land-dots"/>
        <circle cx={target[0]} cy={target[1]} r="44" className="map-range"/>
        <circle cx={target[0]} cy={target[1]} r="32" className="map-range"/>
        {sites.map(site => {
          const coords = origins[site];
          if (!coords) return null;
          const [x,y] = project(...coords);
          const severity = incidents.some(i => i.origin === site && i.severity === "critical") ? "critical" : "medium";
          const path = `M${x},${y} Q${(x+target[0])/2},${Math.min(y,target[1])-42} ${target[0]},${target[1]}`;
          return <g key={site} className={`map-origin ${severity}`}><path d={path} className="arc"/><path d={path} className="arc-travel"/><circle cx={x} cy={y} r="9" className="map-pulse"/><circle cx={x} cy={y} r="4"/><text x={x} y={y + 18} textAnchor="middle">{site}</text></g>;
        })}
        <circle cx={target[0]} cy={target[1]} r="9" className="target-ring"/><circle cx={target[0]} cy={target[1]} r="4" fill="var(--cyan)"/>
        <text x={target[0]+13} y={target[1]+4} className="target-label">EDGE</text>
      </svg>
    </div>
    <div className="map-legend"><span><i className="critical"/> Critical</span><span><i className="medium"/> Other origins</span><span><MapPin size={13}/> Edge sensor</span></div>
  </>;
}
