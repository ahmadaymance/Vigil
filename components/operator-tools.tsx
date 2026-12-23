"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, AudioLines, CircleHelp, FlaskConical, Moon, Search, Sun, Volume2, VolumeX, X } from "lucide-react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { telemetry } from "@/lib/api";
import { scenarioNames } from "@/lib/fixtures";
import type { Incident, Scenario } from "@/lib/model";
import { navigation } from "@/lib/navigation";
import { useRouter } from "next/navigation";
import { Dialog } from "./dialog";
import { useTelemetry } from "./telemetry";
import { Badge } from "./ui";

const scenarioDescription: Record<Scenario, string> = {
  "Port scan": "See how a sweep detection changes gateway risk.",
  "DDoS": "Observe a sharp ingress spike and a critical alert.",
  "Brute force": "Review a burst of authentication failures.",
  "IoT anomaly": "Investigate an unexpected outbound beacon.",
};

function ScenarioButton({ open }: { open: () => void }) {
  const reduce = useReducedMotion();
  const x = useMotionValue(0), y = useMotionValue(0);
  const sx = useSpring(x, { stiffness:320, damping:22 });
  const sy = useSpring(y, { stiffness:320, damping:22 });
  return <span className="magnet" onPointerMove={event => {
    if (reduce || event.pointerType !== "mouse") return;
    const bounds = event.currentTarget.getBoundingClientRect();
    x.set((event.clientX - bounds.left - bounds.width / 2) * .16);
    y.set((event.clientY - bounds.top - bounds.height / 2) * .23);
  }} onPointerLeave={() => { x.set(0); y.set(0); }}>
    <motion.button style={{x:sx,y:sy}} className="button scenario-trigger" onClick={open} aria-label="Run scenario"><FlaskConical size={15}/><span>Run scenario</span></motion.button>
  </span>;
}

function SearchDialog({ close }: { close: () => void }) {
  const router = useRouter();
  const { devices, incidents } = useTelemetry();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const results = [
    ...navigation.map(item => ({ href:item.href, title:item.label, detail:"Page", search:item.label })),
    ...devices.map(d => ({ href:`/devices?device=${d.id}`, title:d.name, detail:d.ip, search:`${d.name} ${d.ip} ${d.mac} ${d.segment}` })),
    ...incidents.map(i => ({ href:`/incidents?incident=${i.id}`, title:i.title, detail:i.id, search:`${i.title} ${i.id} ${i.type} ${i.severity}` })),
  ].filter(result => result.search.toLowerCase().includes(query.trim().toLowerCase())).slice(0,9);
  return <Dialog title="Search workspace" close={close}>
    <div className="palette">
      <label className="field-search"><Search size={17}/><input autoFocus aria-label="Search pages, devices and incidents" placeholder="Page, hostname, IP or incident ID" value={query}
        onChange={event => { setQuery(event.target.value); setActive(0); }} onKeyDown={event => {
          if (!results.length) return;
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            setActive((active + (event.key === "ArrowDown" ? 1 : -1) + results.length) % results.length);
          }
          if (event.key === "Enter") { event.preventDefault(); router.push(results[Math.min(active,results.length - 1)].href); close(); }
        }}/></label>
      {results.length ? <ul>{results.map((item,index) => <li key={item.href}><Link href={item.href} className={index === active ? "palette-active" : ""} onFocus={() => setActive(index)} onClick={close}><strong>{item.title}</strong><small className="mono">{item.detail}</small><ArrowUpRight size={13}/></Link></li>)}</ul> : <p className="empty">No matches. Try a hostname, IP address or incident ID.</p>}
    </div>
  </Dialog>;
}

function beep(context: AudioContext) {
  void context.resume().then(() => {
    if (context.state !== "running") return;
    const tone = context.createOscillator();
    const gain = context.createGain();
    tone.type = "sine";
    tone.frequency.setValueAtTime(610, context.currentTime);
    tone.frequency.exponentialRampToValueAtTime(430, context.currentTime + .17);
    gain.gain.setValueAtTime(.055, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(.001, context.currentTime + .23);
    tone.connect(gain).connect(context.destination);
    tone.start();
    tone.stop(context.currentTime + .24);
    tone.onended = () => { tone.disconnect(); gain.disconnect(); };
  }).catch(() => undefined);
}

export function OperatorTools() {
  const [modal, setModal] = useState<"search" | "scenarios" | "help" | null>(null);
  const [light, setLight] = useState(false);
  const [sound, setSound] = useState(false);
  const [notice, setNotice] = useState<Incident | null>(null);
  const audio = useRef<AudioContext | null>(null);
  const router = useRouter();
  useEffect(() => {
    const preferred = localStorage.getItem("vigil-theme") === "light";
    setLight(preferred);
    document.documentElement.dataset.theme = preferred ? "light" : "dark";
    setSound(localStorage.getItem("vigil-sound") === "on");
    return () => { if (audio.current) void audio.current.close().catch(() => undefined); };
  }, []);
  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        if (document.querySelector("dialog[open]")) return;
        event.preventDefault();
        setModal("search");
        return;
      }
      const target = event.target;
      if ((target instanceof HTMLElement && (target.isContentEditable || /INPUT|TEXTAREA|SELECT/.test(target.tagName))) || document.querySelector("dialog[open]")) return;
      const key = event.code || event.key;
      if (event.altKey && /^(Digit)?[1-6]$/.test(key)) {
        event.preventDefault();
        router.push(navigation[Number(key.at(-1)) - 1].href);
      }
      if (event.key === "/" && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault();
        setModal("search");
      }
    }
    window.addEventListener("keydown",shortcut);
    return () => window.removeEventListener("keydown",shortcut);
  }, [router]);
  useEffect(() => {
    if (!notice) return;
    const hide = setTimeout(() => setNotice(null), 8500);
    return () => clearTimeout(hide);
  }, [notice]);
  function toggleTheme() {
    const next = !light;
    setLight(next);
    document.documentElement.dataset.theme = next ? "light" : "dark";
    localStorage.setItem("vigil-theme",next ? "light" : "dark");
  }
  function toggleSound() {
    if (!sound && typeof AudioContext !== "undefined") {
      audio.current ??= new AudioContext();
      beep(audio.current);
    }
    setSound(!sound);
    localStorage.setItem("vigil-sound",sound ? "off" : "on");
  }
  function run(scenario: Scenario) {
    const incident = telemetry.runScenario?.(scenario);
    if (!incident) return;
    setNotice(incident);
    setModal(null);
    if (sound && typeof AudioContext !== "undefined") {
      audio.current ??= new AudioContext();
      beep(audio.current);
    }
  }
  return <>
    <div className="operator-tools">
      <button className="button search-trigger" onClick={() => setModal("search")} aria-label="Search workspace" aria-keyshortcuts="Control+K Meta+K /"><Search size={15}/><span>Search</span><kbd>Ctrl K</kbd></button>
      <button className="icon-button" onClick={toggleTheme} aria-label={light ? "Switch to dark theme" : "Switch to light theme"}>{light ? <Moon size={16}/> : <Sun size={16}/>}</button>
      <button className="icon-button" onClick={toggleSound} aria-label="Alert sound" aria-pressed={sound}>{sound ? <Volume2 size={17}/> : <VolumeX size={17}/>}</button>
      <button className="icon-button help-trigger" onClick={() => setModal("help")} aria-label="Keyboard shortcuts"><CircleHelp size={17}/></button>
      {telemetry.runScenario && <ScenarioButton open={() => setModal("scenarios")}/>}
    </div>
    {modal === "search" && <SearchDialog close={() => setModal(null)}/>}
    {modal === "help" && <Dialog title="Keyboard shortcuts" close={() => setModal(null)}><dl className="shortcut-list">
      <div><dt>Search workspace</dt><dd><kbd>Ctrl K</kbd> <kbd>⌘ K</kbd> <kbd>/</kbd></dd></div>
      <div><dt>Navigate between pages</dt><dd><kbd>Alt 1–6</kbd></dd></div>
      <div><dt>Move through search results</dt><dd><kbd>↑</kbd> <kbd>↓</kbd></dd></div>
      <div><dt>Close dialog</dt><dd><kbd>Esc</kbd></dd></div>
    </dl></Dialog>}
    {modal === "scenarios" && <Dialog title="Run a demo scenario" close={() => setModal(null)}><div className="scenario-list"><p>Generate synthetic signals in your current session.</p>{scenarioNames.map(scenario => <button key={scenario} onClick={() => run(scenario)}><span className="panel-icon"><AudioLines size={16}/></span><span><strong>{scenario}</strong><small>{scenarioDescription[scenario]}</small></span><ArrowUpRight size={15}/></button>)}</div></Dialog>}
    <div className="toast-area" aria-live="polite">{notice && <div className="toast"><Badge value={notice.severity}/><strong>{notice.title}</strong><button className="icon-button" onClick={() => setNotice(null)} aria-label="Dismiss alert"><X size={14}/></button><Link className="text-button" href={`/incidents?incident=${notice.id}`} onClick={() => setNotice(null)}>Open incident <ArrowUpRight size={13}/></Link></div>}</div>
  </>;
}
