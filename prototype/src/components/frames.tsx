"use client";

/* The three kinds of screen: the Camp Lead's phone app, the on-site phones (offline first,
   high-contrast: the Camp Gas Lead and the Fuel Management crew) and the desktop consoles
   (Fuel Management, Gas24 and AfrikaBurn staff). */

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { shortStamp } from "@/lib/format.ts";
import { campOf } from "@/lib/model.ts";
import { useStore } from "@/lib/store.tsx";
import type { DeviceId, Phase } from "@/lib/types.ts";
import { Icon } from "./ui.tsx";

function themeClass(theme: "light" | "dark" | "onsite"): string {
  return theme === "dark" ? "t-dark" : "t-light";
}

export function PhoneApp({ title, back, tab, children, bare }: {
  title?: string; back?: string; tab?: "order" | "plan" | "statement"; children: ReactNode; bare?: boolean;
}) {
  const { state } = useStore();
  const camp = campOf(state, state.activeCampId);
  return (
    <div className={`phone-col ${themeClass(state.demo.theme)}`}>
      <div className="gx app">
        {!bare && (
          <header className="gx-appbar">
            {back ? (
              <Link className="back" href={back} aria-label="Back"><Icon name="back" size={24} /></Link>
            ) : (
              <span className="gx-emblem">AB</span>
            )}
            <span className="ttl">{title}</span>
            {camp ? <span className="camp">{camp.name}</span> : null}
          </header>
        )}
        <div className="body">{children}</div>
        {tab ? (
          <nav className="gx-tabbar" aria-label="App">
            {([["order", "Order", "box", "/camp"], ["plan", "Days", "clock", "/camp/plan"], ["statement", "Statement", "list", "/camp/statement"]] as const).map(([k, l, i, to]) => (
              <Link key={k} href={to} aria-current={tab === k}><Icon name={i} />{l}</Link>
            ))}
          </nav>
        ) : null}
      </div>
    </div>
  );
}

const WALK: Record<DeviceId, [string, string]> = {
  gaslead: ["Walk to the wifi box", "Leave the wifi box"],
  crew: ["Drive to the wifi box", "Drive back out"],
};

export function SiteApp({ device, title, back, children }: { device: DeviceId; title: string; back?: string; children: ReactNode }) {
  const { state, dispatch, toast } = useStore();
  const d = state.devices[device];
  const last = d.lastSync ? shortStamp(d.lastSync, state.clock.day) : "never";
  const queued = d.queue.length;
  return (
    <div className="phone-col t-onsite">
      <div className="gx app">
        <header className="gx-appbar">
          {back ? <Link className="back" href={back} aria-label="Back"><Icon name="back" size={26} /></Link> : <span className="gx-emblem">AB</span>}
          <span className="ttl" style={{ fontSize: 17 }}>{title}</span>
        </header>
        <div className={`gx-sync${d.online ? " gx-sync--online" : ""}`}>
          <Icon name={d.online ? "wifi" : "wifioff"} />
          <span>{d.online ? "Online · updated " : "Offline · last updated "}{last}</span>
          {queued ? <span className="q">{queued} waiting to send</span> : null}
        </div>
        <div className="demo-net">
          <span>Demo:</span>
          <button type="button" onClick={() => {
            dispatch({ type: "DEVICE_ONLINE", device, online: !d.online });
            toast(d.online ? "No signal now. Taps wait on this phone." : queued ? `Sent ${queued} waiting ${queued === 1 ? "update" : "updates"}.` : "Online. Nothing was waiting.");
          }}>
            <Icon name={d.online ? "wifioff" : "wifi"} size={16} />{d.online ? WALK[device][1] : WALK[device][0]}
          </button>
        </div>
        <div className="body" style={{ fontSize: 18, lineHeight: "26px" }}>{children}</div>
      </div>
    </div>
  );
}

export const PHASES: { id: Phase; label: string }[] = [
  { id: "setup", label: "Setup" },
  { id: "ordering", label: "Ordering" },
  { id: "locked", label: "Tags and load" },
  { id: "operations", label: "On site" },
  { id: "settling", label: "Returns" },
  { id: "closed", label: "Closed" },
];

export type ConsoleKind = "fuel" | "gas24" | "ab" | "placement";

const RAILS: Record<ConsoleKind, { name: string; who: string; groups: [string, [string, string][]][] }> = {
  fuel: {
    name: "Fuel Management", who: "Kim van Zyl, Fuel Management",
    groups: [
      ["Plan", [["Setup", "/fuel/setup"], ["Orders", "/fuel/orders"]]],
      ["Run", [["Stock", "/fuel/stock"], ["Cylinders", "/fuel/cylinders"], ["Run plan", "/fuel/runs"], ["Close", "/fuel/close"]]],
      ["Records", [["Activity", "/fuel"]]],
    ],
  },
  gas24: {
    name: "Gas24", who: "Gas24 orders and finance",
    groups: [
      ["Orders", [["Orders and payments", "/gas24"], ["Prices", "/gas24/prices"]]],
      ["Stock", [["Tags and load", "/gas24/tags"], ["Returns", "/gas24/returns"]]],
    ],
  },
  ab: {
    name: "AfrikaBurn", who: "AfrikaBurn staff",
    groups: [["Gas", [["Approvals", "/afrikaburn"]]]],
  },
  placement: {
    name: "Placement", who: "Theme camp wrangler",
    groups: [["Projects", [["Placement", "/placement"]]]],
  },
};

export function Console({ kind, tab, children, action, dialog }: { kind: ConsoleKind; tab: string; children: ReactNode; action?: ReactNode; dialog?: ReactNode }) {
  const { state } = useStore();
  const pathname = usePathname();
  const pi = PHASES.findIndex((p) => p.id === state.phase);
  const rail = RAILS[kind];
  return (
    <div className={`console-col ${themeClass(state.demo.theme)}`}>
      <div className="gx gx-dense gx-dash rel">
        <nav className="gx-rail" aria-label="Console">
          <span className="gx-wordmark"><span className="gx-emblem">AB</span>{rail.name}</span>
          {rail.groups.map(([g, items]) => (
            <div key={g} className="rail-grp">
              <span className="grp">{g}</span>
              {items.map(([l, to]) => <Link key={l} href={to} className="rail-link" aria-current={l === tab || pathname?.replace(/\/$/, "") === to}>{l}</Link>)}
            </div>
          ))}
          <span className="foot">{state.edition.year} edition<br />{rail.who}</span>
        </nav>
        <div className="main">
          <header className="gx-cbar">
            <span className="ttl">{tab}</span>
            <span className="gx-search"><Icon name="search" />Find a camp, order or tag</span>
          </header>
          <div className="gx-phases">
            {PHASES.map((p, i) => (
              <span key={p.id} className={`gx-phase ${i < pi ? "done" : i === pi ? "now" : ""}`}><i>{i < pi ? "✓" : i + 1}</i>{p.label}</span>
            ))}
            {action}
          </div>
          <div className="cbody">{children}</div>
        </div>
        {dialog}
      </div>
    </div>
  );
}
