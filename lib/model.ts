export const severities = ["critical", "high", "medium", "low"] as const;
export type Severity = typeof severities[number];
export type DeviceStatus = "online" | "at-risk" | "offline";
export type IncidentStatus = "open" | "acknowledged" | "resolved";
export type Scenario = "Port scan" | "DDoS" | "Brute force" | "IoT anomaly";
export type Point = { time: number; inbound: number; outbound: number };
export type Device = {
  id: string; name: string; kind: string; segment: string; ip: string; mac: string;
  status: DeviceStatus; risk: number; seen: number; history: number[]; protocol: string;
};
export type Incident = {
  id: string; title: string; type: Scenario; deviceId: string; severity: Severity;
  status: IncidentStatus; time: number; origin: string; confidence: number; summary: string;
  coordinates?: [longitude: number, latitude: number];
  features: { name: string; value: number }[];
  timeline: { time: number; text: string }[];
};
export type Log = {
  id: string; time: number; source: string; severity: Severity | "info"; message: string;
};
export type Snapshot = {
  time: number; devices: Device[]; incidents: Incident[]; traffic: Point[]; logs: Log[];
  links: { source: string; target: string }[];
  sensor?: [longitude: number, latitude: number];
};
