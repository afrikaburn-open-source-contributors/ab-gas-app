"use client";

/* The demo's own controls, kept visually apart from the app: who you are, which moment of the year,
   the clock, the guide, the open questions and the emails the app would have sent.
   On a phone the controls fold away behind one button, so the screen under them has room. */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { stamp } from "@/lib/format.ts";
import { ROLES } from "@/lib/journeys.ts";
import { QUESTIONS, Q_STATUS_LABEL } from "@/lib/questions.ts";
import { SIGNPOSTS } from "@/lib/signposts.ts";
import { SCENARIOS } from "@/lib/scenarios.ts";
import { useGo, useStore } from "@/lib/store.tsx";
import { Feedback } from "./feedback.tsx";

type Panel = "guide" | "questions" | "emails" | null;

/* Whether the controls are open on a phone. Kept apart from the demo's data, so starting a
   moment or resetting doesn't fold them. On wider screens they always show (globals.css). */
const CONTROLS_KEY = "ab-gas-demo-controls";

const ROLE_LINKS: [string, string, string][] = [
  ["lead", "Camp Lead", "/camp"],
  ["gaslead", "Camp Gas Lead", "/onsite"],
  ["crew", "Crew", "/crew"],
  ["fm", "Fuel Management", "/fuel"],
  ["gas24", "Gas24", "/gas24"],
  ["ab", "AfrikaBurn", "/afrikaburn"],
  ["wrangler", "Placement", "/placement"],
];

function roleOf(path: string): string {
  const found: [string, string][] = [["/camp", "lead"], ["/onsite", "gaslead"], ["/crew", "crew"], ["/fuel", "fm"], ["/gas24", "gas24"], ["/afrikaburn", "ab"], ["/placement", "wrangler"]];
  return found.find(([p]) => path.startsWith(p))?.[1] ?? "";
}

export function DemoBar() {
  const { state, dispatch, loadScenario, toast } = useStore();
  const [panel, setPanel] = useState<Panel>(null);
  const pathname = usePathname() ?? "/";
  const go = useGo();
  const role = roleOf(pathname);
  const scenario = SCENARIOS.find((x) => x.id === state.scenario);
  const [open, setOpenState] = useState(false);

  useEffect(() => {
    try {
      if (window.localStorage.getItem(CONTROLS_KEY) === "1") setOpenState(true);
    } catch {
      /* no storage: start folded */
    }
  }, []);

  const setOpen = (next: boolean) => {
    setOpenState(next);
    try {
      window.localStorage.setItem(CONTROLS_KEY, next ? "1" : "0");
    } catch {
      /* no storage: the choice lasts until the page reloads */
    }
  };

  const switchTo = (id: string) => {
    loadScenario(id);
    toast(`Moved to "${SCENARIOS.find((x) => x.id === id)?.label}". Changes you made before were set aside.`);
  };

  return (
    <>
      <header className={open ? "demo-bar is-open" : "demo-bar"}>
        <Link href="/" className="demo-brand"><span className="gx-emblem t-light">AB</span><span><b>Gas</b><small>Clickable demo, not the real app</small></span></Link>
        <button type="button" className="demo-btn demo-toggle" aria-expanded={open} aria-controls="demo-controls" onClick={() => setOpen(!open)}>
          <span className="demo-toggle-text"><b>Demo controls</b><small>{ROLE_LINKS.find(([id]) => id === role)?.[1] ?? "Start page"} · {scenario?.label}</small></span>
          <span className="demo-toggle-icon" aria-hidden="true">{open ? "▴" : "▾"}</span>
        </button>
        <div id="demo-controls" className="demo-more">
        <nav className="demo-roles" aria-label="Who you are">
          {ROLE_LINKS.map(([id, label, href]) => <Link key={id} href={href} aria-current={role === id ? "page" : undefined} onClick={() => setOpen(false)}>{label}</Link>)}
        </nav>
        <div className="demo-moment">
          <label htmlFor="moment">Moment</label>
          <select id="moment" value={state.scenario} onChange={(e) => switchTo(e.target.value)}>
            {SCENARIOS.map((x) => <option key={x.id} value={x.id}>{x.label} · {x.when}</option>)}
          </select>
          <span className="demo-clock" title="The demo's clock">{stamp(state.clock)}</span>
          <button type="button" className="demo-btn" onClick={() => dispatch({ type: "ADVANCE", minutes: 15 })} title="Move the clock on 15 minutes">+15 min</button>
        </div>
        <div className="demo-actions">
          <Feedback />
          <button type="button" className="demo-btn" aria-expanded={panel === "guide"} onClick={() => setPanel(panel === "guide" ? null : "guide")}>Guide</button>
          <button type="button" className="demo-btn" aria-expanded={panel === "questions"} onClick={() => setPanel(panel === "questions" ? null : "questions")}>Open questions</button>
          <button type="button" className="demo-btn" aria-expanded={panel === "emails"} onClick={() => setPanel(panel === "emails" ? null : "emails")}>Emails <span className="demo-count">{state.emails.length}</span></button>
          <button type="button" className="demo-btn" onClick={() => dispatch({ type: "SET_SIGNPOSTS", show: !state.demo.signposts })}>{state.demo.signposts ? "Hide signposts" : "Show signposts"}</button>
          <button type="button" className="demo-btn" onClick={() => dispatch({ type: "SET_THEME", theme: state.demo.theme === "dark" ? "light" : "dark" })}>{state.demo.theme === "dark" ? "Day" : "Night"}</button>
          <button type="button" className="demo-btn" onClick={() => { loadScenario(state.scenario); toast(`Reset to the start of "${scenario?.label}".`); }}>Reset</button>
        </div>
        </div>
      </header>

      {panel && (
        <div className="demo-panel" onClick={(e) => { if (e.target === e.currentTarget) setPanel(null); }}>
          <div className="demo-panel-in" role="dialog" aria-label={panel}>
            <div className="demo-spread">
              <h2>{panel === "guide" ? "Journeys to try" : panel === "questions" ? "Open questions" : "Emails the app would send"}</h2>
              <button type="button" className="demo-btn" onClick={() => setPanel(null)}>Close</button>
            </div>

            {panel === "guide" && (
              <>
                <p className="demo-muted">Each journey starts at the right moment of the year. Starting one sets aside what you changed before. Open the app in two tabs to play two people at once, such as the crew and Fuel Management: they share the same data.</p>
                {ROLES.map((r) => (
                  <section key={r.id}>
                    <h3>{r.label} · {r.person} <small>{r.device}</small></h3>
                    <ol className="demo-journeys">
                      {r.journeys.map((j) => (
                        <li key={j.id}>
                          <button type="button" onClick={() => {
                            if (state.scenario !== j.scenario) loadScenario(j.scenario);
                            setPanel(null);
                            setOpen(false);
                            go(j.start);
                          }}>
                            <b>{j.title}</b> <span className="demo-ref">{j.ref}</span>
                            <span className="demo-muted">{j.story}</span>
                            <span className="demo-ref">Starts at: {SCENARIOS.find((x) => x.id === j.scenario)?.label}</span>
                          </button>
                        </li>
                      ))}
                    </ol>
                  </section>
                ))}
              </>
            )}

            {panel === "questions" && (
              <>
                <p className="demo-muted">The tags in the screens (⚠ still open, ◐ partly answered, ✓ answered) point here. Answers come from Graeme, up to 22 Dec 2026.</p>
                <h3>Signposts: what should happen here? <small>{Object.keys(SIGNPOSTS).length}</small></h3>
                <p className="demo-muted">Places where the requirements don&apos;t say. Open one to see it on its screen, then choose <b>Answer this</b>.</p>
                <ol className="demo-journeys">
                  {Object.entries(SIGNPOSTS).map(([id, s]) => (
                    <li key={id}>
                      <button type="button" onClick={() => {
                        if (state.scenario !== s.scenario) loadScenario(s.scenario);
                        dispatch({ type: "SET_SIGNPOSTS", show: true });
                        setPanel(null);
                        setOpen(false);
                        go(s.href);
                      }}>
                        <b>{s.title}</b>
                        <span className="demo-muted">{s.question}</span>
                        <span className="demo-ref">{s.where}{s.code ? ` · ${s.code}` : ""}</span>
                      </button>
                    </li>
                  ))}
                </ol>
                <h3>Questions from the decisions record</h3>
                {Object.entries(QUESTIONS).map(([code, q]) => (
                  <div key={code} className="demo-q">
                    <b>{code === "P" ? "Proposed" : code} · {q.title}</b>
                    {q.status ? <span className={`qst qst--${q.status}`}>{Q_STATUS_LABEL[q.status]}</span> : null}
                    <p>{q.question}</p>
                    {q.answer ? <p className="qans">{q.answer}</p> : null}
                    {q.decision ? <p className="qdec">{q.decision}</p> : null}
                  </div>
                ))}
              </>
            )}

            {panel === "emails" && (
              <>
                <p className="demo-muted">Nothing is sent. This is the outbox the app would use.</p>
                {state.emails.length === 0 && <p>No emails yet in this moment.</p>}
                {state.emails.map((m) => (
                  <article key={m.id} className="demo-mail">
                    <div className="demo-spread"><b>{m.subject}</b><span className="demo-ref">{m.at}</span></div>
                    <div className="demo-muted">To: {m.to}</div>
                    <p>{m.body}</p>
                  </article>
                ))}
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
