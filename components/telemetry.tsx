"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { telemetry } from "@/lib/api";
import { initialSnapshot } from "@/lib/fixtures";

const Telemetry = createContext(initialSnapshot());

export function TelemetryProvider({ children }: { children: React.ReactNode }) {
  const [snapshot, setSnapshot] = useState(initialSnapshot);
  useEffect(() => {
    setSnapshot(telemetry.getSnapshot());
    return telemetry.subscribe(setSnapshot);
  }, []);
  return <Telemetry.Provider value={snapshot}>{children}</Telemetry.Provider>;
}

export const useTelemetry = () => useContext(Telemetry);
