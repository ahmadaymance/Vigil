import { initialSnapshot } from "./fixtures";
import type { IncidentStatus, Log, Snapshot } from "./model";

export interface TelemetrySource {
  getSnapshot(): Snapshot;
  subscribe(listener: (snapshot: Snapshot) => void): () => void;
  updateIncident(id: string, status: Exclude<IncidentStatus, "open">): Promise<boolean>;
}

function createDemoSource(): TelemetrySource {
  let snapshot = initialSnapshot(Date.now());
  let tick = 0;
  const listeners = new Set<(value: Snapshot) => void>();
  let timer: ReturnType<typeof setInterval> | undefined;
  const emit = () => listeners.forEach(notify => notify(snapshot));

  return {
    getSnapshot: () => snapshot,
    subscribe(listener) {
      listeners.add(listener);
      timer ??= setInterval(() => {
        const time = Date.now();
        const previous = snapshot.traffic.at(-1)!;
        const inbound = Math.round(104 + 18 * Math.sin(tick * .62) + 9 * Math.sin(tick * 2.3));
        const point = { time, inbound, outbound: Math.round(inbound * .33 + 5 * Math.cos(tick)) };
        const device = snapshot.devices[tick % snapshot.devices.length];
        const log = { id: `flow-${tick++}`, time, source: "Pi Sensor 01", severity: "info" as const, message: `${device.protocol} flow sample · ${device.ip} · ${point.inbound} Mbps aggregate` };
        snapshot = {
          ...snapshot, time,
          traffic: point.time > previous.time ? [...snapshot.traffic.slice(-71), point] : snapshot.traffic,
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
  };
}

export const telemetry: TelemetrySource = createDemoSource();
