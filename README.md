# Vigilith

Vigil is the repository for **Vigilith**, the security operations centre for IoTGuard. It gives operators a live view of the network, device risk, detections and incident response. The browser demo starts with synthetic telemetry and works without a backend.

IoTGuard handles detection with Raspberry Pi edge capture, Suricata, LightGBM, Isolation Forest and SHAP. SubnetLab models network design and configuration. Vigilith turns detection output into an operator workflow. Aureum and the portfolio serve their own product and career audiences.

Built by Ahmad Ayman Ismail, a Computer Engineer focused on networks, network security and full-stack development. Studied the full CCNA curriculum. Exam pending.

## Operator views

| View | What you can do |
| --- | --- |
| Command Centre | Review devices online, alerts today, peak device risk, live traffic and reported incident origins. Change the traffic window and open an incident. |
| Topology | Inspect connected devices and status, highlight segments, pause packet animation and open the inventory. |
| Incidents | Filter by severity, type, device and status. Review the timeline and simulated SHAP contributions, acknowledge or resolve an incident, and download a Markdown report. |
| Devices | Search hostname, IP, MAC or segment. Switch between grid and list, filter status and inspect risk, traffic history and last seen. |
| Analytics | Compare severity over time and attack counts, or inspect current top talkers and protocol shares. |
| Live Feed | Pause and resume the view, or filter the latest 200 events by severity and text. |

**Run scenario** generates a port scan, DDoS, brute force or anomalous IoT detection inside the demo. A scenario changes the incident queue, device risk, log feed and traffic waveform. It creates synthetic records in browser memory.

Search with **Ctrl+K**, **⌘+K** or **/**. Use **Alt+1–6** to jump between views. Theme and sound preferences persist locally. Reloading resets the incident and telemetry session.

## Architecture

```mermaid
flowchart LR
    DEMO["In-browser demo: fixtures, timer, scenarios"]
    LIVE["IoTGuard backend: future WebSocket and REST adapter"]
    API["lib/api.ts · TelemetrySource"]
    CTX["TelemetryProvider · shared snapshot"]
    UI["Six Next.js operator views"]
    DEMO --> API
    LIVE -.-> API
    API --> CTX --> UI
    UI -->|"Incident actions"| API
```

Next.js App Router with strict TypeScript, Tailwind CSS, Motion and Recharts. [lib/model.ts](lib/model.ts) defines the shared snapshot. [lib/api.ts](lib/api.ts) selects the source. [lib/demo.ts](lib/demo.ts) owns simulation state, incident transitions and bounded history.

To connect IoTGuard later, supply a `TelemetrySource` with `mode: "live"` in `lib/api.ts`. Use `getSnapshot()` for the initial state and a browser WebSocket to emit normalized snapshots through `subscribe()`. Close the connection when the last subscriber leaves and implement reconnect and payload validation within the adapter. Map `updateIncident()` to the authenticated backend action and publish the resulting snapshot. Omit the optional `runScenario()` method to hide demo controls. Send timestamps in epoch milliseconds, throughput in Mbps and risk on a 0–100 scale. Supply link endpoints and optional geographic coordinates in the snapshot so views can render them directly.

## Screenshots

### Command Centre

![Command Centre with live traffic, threat map and incidents](docs/screenshots/command-centre.jpg)

### Topology

![Interactive network topology with the device inspector](docs/screenshots/topology.jpg)

### Incident drawer

![Incident details with SHAP contributions and response actions](docs/screenshots/incident.jpg)

## Run locally

Use Node.js 22 or later.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Playwright uses a separate local server and an installed Google Chrome.

```sh
npm run typecheck
npm run build
npm test
```

## Deploy to Vercel

1. Push the repository to a Git provider and import it as a new Vercel project.
2. Select the **Next.js** preset and keep the repository root as the project root.
3. Keep the detected build settings and deploy. Demo mode needs no environment variables.
4. Open the deployment, run a scenario and confirm the alert appears in Incidents and Live Feed.

See [Vercel Git deployments](https://vercel.com/docs/git).

Map outlines derived from Natural Earth via [world-atlas](https://github.com/topojson/world-atlas). Regenerate the map with `npm run map` and Python 3.
