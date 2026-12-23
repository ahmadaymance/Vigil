import { Activity, Boxes, ChartNoAxesCombined, Network, ShieldAlert, Terminal } from "lucide-react";

export const navigation = [
  { href: "/", label: "Command Centre", icon: Activity },
  { href: "/topology", label: "Topology", icon: Network },
  { href: "/incidents", label: "Incidents", icon: ShieldAlert },
  { href: "/devices", label: "Devices", icon: Boxes },
  { href: "/analytics", label: "Analytics", icon: ChartNoAxesCombined },
  { href: "/live-feed", label: "Live Feed", icon: Terminal },
] as const;
