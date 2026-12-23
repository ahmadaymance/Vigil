import { initialSnapshot } from "./fixtures";
import type { Snapshot } from "./model";

export interface TelemetrySource {
  getSnapshot(): Snapshot;
  subscribe(listener: (snapshot: Snapshot) => void): () => void;
}

function createDemoSource(): TelemetrySource {
  let snapshot = initialSnapshot(Date.now());
  let tick = 0;
  const listeners = new Set<(value: Snapshot) => void>();
  let timer: ReturnType<typeof setInterval> | undefined;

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
        listeners.forEach(notify => notify(snapshot));
      }, 3200);
      return () => {
        listeners.delete(listener);
        if (!listeners.size) { clearInterval(timer); timer = undefined; }
      };
    },
  };
}

export const telemetry: TelemetrySource = createDemoSource();
