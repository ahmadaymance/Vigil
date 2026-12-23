import type { Device, Incident, Scenario, Severity, Snapshot } from "./model";

export const scenarioNames: Scenario[] = ["Port scan", "DDoS", "Brute force", "IoT anomaly"];
const catalog = {
  "Port scan": { title: "Unusual port sweep", severity: "high", origin: "Frankfurt", summary: "The sensor observed a sharp increase in distinct destination ports across a short interval.", features: ["Distinct ports", "Short connections", "SYN ratio", "Flow duration"] },
  "DDoS": { title: "Traffic flood detected", severity: "critical", origin: "Singapore", summary: "Inbound packet volume crossed the edge sensor baseline while source diversity increased.", features: ["Packets per second", "Source diversity", "Inbound byte ratio", "Flow duration"] },
  "Brute force": { title: "Repeated authentication failures", severity: "high", origin: "Dallas", summary: "Repeated failed authentication events on the same device exceeded its baseline.", features: ["Failed logins", "Attempt frequency", "Source reuse", "Session duration"] },
  "IoT anomaly": { title: "Unusual device beaconing", severity: "medium", origin: "São Paulo", summary: "A device began making periodic outbound connections outside its established traffic profile.", features: ["Interval regularity", "New destinations", "Outbound bytes", "Packet size"] },
} satisfies Record<Scenario, {title: string; severity: Severity; origin: string; summary: string; features: string[]}>;
const coordinates: Record<Scenario, [number,number]> = {
  "Port scan": [8.68,50.11], "DDoS": [103.82,1.35], "Brute force": [-96.8,32.8], "IoT anomaly": [-46.63,-23.55],
};

export function makeIncident(type: Scenario, deviceId: string, time: number, id: number): Incident {
  const row = catalog[type];
  return {
    id: `VGL-${id}`, title: row.title, type, deviceId, severity: row.severity, status: "open", time,
    origin: row.origin, coordinates: coordinates[type], summary: row.summary, confidence: type === "IoT anomaly" ? 84 : type === "DDoS" ? 99 : 96,
    features: row.features.map((name, i) => ({ name, value: [0.42, 0.26, 0.15, -0.09][i] })),
    timeline: [{ time: time - 1200, text: "Synthetic telemetry observed by edge sensor" }, { time, text: "IoTGuard correlated signals and opened an incident" }],
  };
}

const inventory = [
  ["edge", "Edge Gateway", "Gateway", "Core", "1", "MQTT"],
  ["pi", "Pi Sensor 01", "Edge sensor", "Core", "14", "MQTT"],
  ["cam", "Camera North", "IP camera", "Cameras", "32", "RTSP"],
  ["cam2", "Camera Loading", "IP camera", "Cameras", "33", "RTSP"],
  ["plc", "PLC Line 04", "Controller", "Industrial", "41", "Modbus"],
  ["temp", "Temp Array 02", "Sensor", "Industrial", "42", "MQTT"],
  ["ap", "Access Point 07", "Wireless AP", "Facilities", "61", "HTTPS"],
  ["door", "Badge Reader 03", "Access control", "Facilities", "62", "HTTPS"],
  ["hvac", "HVAC Controller", "Controller", "Facilities", "63", "Modbus"],
] as const;
export const seedTime = Date.UTC(2026, 4, 18, 14, 32, 8);
const wave = [34, 30, 33, 31, 44, 45, 43, 59, 47, 49, 56, 54, 38, 38, 43, 43, 62, 60, 71, 84, 76, 88, 67, 59, 58, 65, 62, 74, 71, 81, 77, 92, 94, 84, 89, 86, 98, 92, 92, 104, 100, 118, 126];

export function initialSnapshot(time = seedTime): Snapshot {
  const devices: Device[] = inventory.map(([id, name, kind, segment, host, protocol], index) => ({
    id, name, kind, segment, protocol, ip: `10.42.0.${host}`, mac: `02:42:AC:10:00:${Number(host).toString(16).toUpperCase().padStart(2,"0")}`,
    status: id === "cam" ? "at-risk" : id === "door" ? "offline" : "online",
    risk: id === "cam" ? 78 : id === "door" ? 55 : 4 + index * 3,
    seen: time - (id === "door" ? 920000 : index * 1400),
    history: Array.from({ length: 18 }, (_, point) => id === "door" ? 0 : Math.round((index + 3) * (2 + Math.sin(point * 1.5 + index)) + point % 5)),
  }));
  const incidents = [
    makeIncident("DDoS", "cam", time - 168000, 1042),
    makeIncident("Port scan", "edge", time - 522000, 1041),
    makeIncident("IoT anomaly", "temp", time - 864000, 1040),
    { ...makeIncident("Brute force", "ap", time - 1890000, 1039), status: "resolved" as const },
  ];
  return {
    time, devices, incidents, sensor: [32.85,39.93],
    links: devices.filter(device => device.id !== "edge").map(device => ({ source:"edge", target:device.id })),
    traffic: Array.from({ length: 564 }, (_, i) => {
      const position = i * (wave.length - 1) / 563;
      const index = Math.floor(position);
      const inbound = Math.round(wave[index] + ((wave[index + 1] ?? wave[index]) - wave[index]) * (position - index));
      return { time: time - (563 - i) * 3200, inbound, outbound: Math.round(inbound * .34 + Math.cos(position * .9) * 7) };
    }),
    logs: incidents.map(incident => ({ id: incident.id, time: incident.time, source: "IoTGuard", severity: incident.severity, message: incident.title })),
  };
}
