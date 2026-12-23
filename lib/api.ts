import { createDemoSource } from "./demo";
import type { Incident, IncidentStatus, Scenario, Snapshot } from "./model";

export interface TelemetrySource {
  readonly mode: "demo" | "live";
  getSnapshot(): Snapshot;
  subscribe(listener: (snapshot: Snapshot) => void): () => void;
  updateIncident(id: string, status: Exclude<IncidentStatus, "open">): Promise<boolean>;
  runScenario?(type: Scenario): Incident;
}

export const telemetry: TelemetrySource = createDemoSource();
