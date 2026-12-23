import type { TelemetrySource } from "./api";
import { initialSnapshot, makeIncident } from "./fixtures";
import type { Log, Scenario, Snapshot } from "./model";

const scenarios = {
  "Port scan": { deviceId: "edge", amplitude: 25, risk: 81 },
  "DDoS": { deviceId: "cam", amplitude: 250, risk: 98 },
  "Brute force": { deviceId: "ap", amplitude: 13, risk: 86 },
  "IoT anomaly": { deviceId: "temp", amplitude: 44, risk: 68 },
} satisfies Record<Scenario, { deviceId: string; amplitude: number; risk: number }>;

export function createDemoSource(): TelemetrySource {
  let snapshot = initialSnapshot(Date.now());
  let tick = 0;
  let nextId = 1043;
  let surge = 0;
  const listeners = new Set<(value: Snapshot) => void>();
  let timer: ReturnType<typeof setInterval> | undefined;
  const emit = () => listeners.forEach(notify => notify(snapshot));

  return {
    mode: "demo",
    getSnapshot: () => snapshot,
    subscribe(listener) {
      listeners.add(listener);
      timer ??= setInterval(() => {
        const time = Date.now();
        const previous = snapshot.traffic.at(-1)!;
        surge *= .76;
        const inbound = Math.round(104 + 18 * Math.sin(tick * .62) + 9 * Math.sin(tick * 2.3) + surge);
        const point = { time, inbound, outbound: Math.round(inbound * .33 + 5 * Math.cos(tick)) };
        const active = snapshot.devices.filter(device => device.status !== "offline");
        const device = active[tick % active.length];
        const log = { id: `flow-${tick++}`, time, source: "Pi Sensor 01", severity: "info" as const, message: `${device.protocol} flow sample · ${device.ip} · ${point.inbound} Mbps aggregate` };
        snapshot = {
          ...snapshot, time,
          traffic: point.time > previous.time ? [...snapshot.traffic.slice(-600), point] : snapshot.traffic,
          devices: snapshot.devices.map((item, index) => {
            if (item.status === "offline") return item;
            const sample = Math.max(1, Math.round(item.history.at(-1)! * .64 + (index + 4) * (.6 + Math.sin(tick + index) * .45) + (item.status === "at-risk" ? surge / 15 : 0)));
            return { ...item, seen: time, history: [...item.history.slice(-17),sample] };
          }),
          logs: [log, ...snapshot.logs].slice(0, 200),
        };
        emit();
      }, 3200);
      return () => {
        listeners.delete(listener);
        if (!listeners.size) { clearInterval(timer); timer = undefined; }
      };
    },
    async updateIncident(id, status) {
      const incident = snapshot.incidents.find(item => item.id === id);
      if (!incident || incident.status === status || incident.status === "resolved" ||
          (status === "acknowledged" && incident.status !== "open")) return false;
      const time = Date.now();
      const text = status === "resolved" ? "Operator resolved incident" : "Operator acknowledged incident";
      const log: Log = { id: `${id}-${status}`, time, source: "Operator", severity: "info", message: `${id} · ${text}` };
      snapshot = {
        ...snapshot, time,
        incidents: snapshot.incidents.map(item => item.id === id ? { ...item, status, timeline: [...item.timeline, { time, text }] } : item),
        logs: [log, ...snapshot.logs].slice(0, 200),
      };
      emit();
      return true;
    },
    runScenario(type) {
      const { deviceId, amplitude, risk } = scenarios[type];
      const time = Date.now();
      const incident = makeIncident(type, deviceId, time, nextId++);
      const previous = snapshot.traffic.at(-1)!;
      surge = Math.max(surge, amplitude);
      const log: Log = { id: incident.id, time, source: "IoTGuard", severity: incident.severity, message: `${incident.id} · ${incident.title} · ${incident.origin}` };
      snapshot = {
        ...snapshot, time,
        incidents: [incident, ...snapshot.incidents].slice(0, 250),
        devices: snapshot.devices.map(device => device.id === deviceId ? { ...device, status: "at-risk", risk: Math.max(device.risk, risk), seen: time } : device),
        traffic: [...snapshot.traffic.slice(-600), { time, inbound: previous.inbound + amplitude, outbound: previous.outbound + Math.round(amplitude / 9) }],
        logs: [log, ...snapshot.logs].slice(0, 200),
      };
      emit();
      return incident;
    },
  };
}
