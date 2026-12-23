import type { Metadata } from "next";
import "@fontsource-variable/manrope";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "./globals.css";
import { Shell } from "@/components/shell";
import { TelemetryProvider } from "@/components/telemetry";

export const metadata: Metadata = {
  title: { default: "Vigilith | IoTGuard Operations", template: "%s | Vigilith" },
  description: "A live security operations console for IoTGuard telemetry and incident triage.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body><TelemetryProvider><Shell>{children}</Shell></TelemetryProvider></body>
    </html>
  );
}
