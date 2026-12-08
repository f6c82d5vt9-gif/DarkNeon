import { useEffect, useMemo, useRef, useState } from "react"
import { lampLink, OFFLINE_AFTER_MS, type CommandType, type LampState, type Session } from "./lamp"
import { loadFonts } from "./fonts"
import { TickDial } from "./TickDial"
import "./control.css"

type Tab = "timer" | "records" | "setup"
type Reading = { v: number; t: number }

const fmtClock = (ms: number) =>
  new Date(ms).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
const fmtMMSS = (s: number) => `${Math.floor(s / 60)}:${String(Math.max(0, s) % 60).padStart(2, "0")}`

// ============================================================
// 앱 전체
// ============================================================
export default function ControlApp() {
  const [state, setState] = useState<LampState | null>(null)
  const [sessions, setSessions] = useState<Session[]>([])
  const [readings, setReadings] = useState<Reading[]>([])
  const [tab, setTab] = useState<Tab>("timer")
  const [now, setNow] = useState(Date.now())
  const [toast, setToast] = useState<string | null>(null)

  useEffect(() => {
    document.title = "NEMO LIGHT · App"
    loadFonts()
    return lampLink.start({
      onState: (s) => {
        setState(s)
        setReadings((r) => [...r, { v: s.tilt_value, t: Date.now() }].slice(-40))
      },
      onSessions: setSessions,
    })
  }, [])

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(null), 2200)
    return () => clearTimeout(id)
  }, [toast])

  const send = async (type: CommandType, value?: Record<string, unknown>, ok?: string) => {
    const done = await lampLink.send(type, value)
    setToast(done ? ok ?? "Sent to the lamp" : "Couldn’t reach the server. Try again.")
  }

  const online = lampLink.demo || (state ? now - Date.parse(state.updated_at) < OFFLINE_AFTER_MS : false)
  const blinking = Boolean(online && state?.blinking)

  return (
    <div className="c-root" data-mode={online ? state?.mode ?? "idle" : "offline"}>
      {blinking && <div className="c-edge" aria-hidden="true" />}
      <div className="c-layout">
        {tab === "timer" && <TimerTab state={state} online={online} now={now} readings={readings} send={send} />}
        {tab === "records" && <RecordsTab sessions={sessions} now={now} online={online} state={state} />}
        {tab === "setup" && <SetupTab state={state} online={online} send={send} />}
      </div>
      <BottomNav
        tab={tab}
        onTab={(t) => {
          setTab(t)
          window.scrollTo({ top: 0 })
        }}
      />
      <p className="c-toast" role="status" data-show={toast ? "yes" : "no"}>
        {toast}
      </p>
    </div>
  )
}

// ============================================================
// 공통: 검은 히어로 카드
// ============================================================
function StatusPill({ online, state }: { online: boolean; state: LampState | null }) {
  const label = lampLink.demo ? "Demo" : online ? "Live" : state ? "Offline" : "Connecting…"
  return (
    <span className="c-pill" data-on={online ? "yes" : "no"}>
      <span className="c-pill-dot" aria-hidden="true" />
      {label}
    </span>
  )
}

function HeroTop({ online, state }: { online: boolean; state: LampState | null }) {
  return (
    <div className="c-hero-top">
      <a className="c-wordmark" href="#/about" aria-label="About NEMO LIGHT">
        NEMO LIGHT
      </a>
      <StatusPill online={online} state={state} />
    </div>
  )
}

// ============================================================
// 탭 1: 타이머
// ============================================================
type SendFn = (type: CommandType, value?: Record<string, unknown>, ok?: string) => Promise<void>

function TimerTab({
  state,
  online,
  now,
  readings,
  send,
}: {
  state: LampState | null
  online: boolean
  now: number
  readings: Reading[]
  send: SendFn
}) {
  const mode = state?.mode ?? "idle"
  const running = mode === "focus" || mode === "break"
  const alert = mode === "alert_focus" || mode === "alert_break"

  // 남은 시간: ends_at(초)이 있으면 그걸로 매초 계산, 없으면 램프가 보낸 값
  const remaining =
    state && running
      ? state.ends_at && !state.paused
        ? Math.max(0, Math.round(state.ends_at - now / 1000))
        : state.remaining_s
      : 0
  const duration = state?.duration_s || 0
  const startedAt = now - (duration - remaining) * 1000

  // 시간 끝 신호 이후 흐른 시간 (화면에 "Noticed in"으로 보여줌)
  const alertSince = useRef<number | null>(null)
  if (alert && alertSince.current === null) alertSince.current = now
  if (!alert) alertSince.current = null
  const sinceAlert = alertSince.current ? Math.floor((now - alertSince.current) / 1000) : 0

  let eyebrow = "Ready"
  let big: [string, string] = ["", "Stand it up"]
  let sub = "The timer starts when the lamp is upright"
  let rows: [string, string, string][] = [["Waiting", "", "Stand the lamp up to start"]]

  if (!online) {
    eyebrow = state ? "Lamp offline" : "Connecting"
    big = ["", "No signal"]
    sub = state ? `Last seen ${fmtClock(Date.parse(state.updated_at))}` : "Looking for the lamp…"
    rows = [["Check", "", "Lamp power and Wi-Fi hotspot"]]
  } else if (running) {
    const focus = mode === "focus"
    eyebrow = state?.paused ? "Paused" : focus ? "Now in focus" : "On break"
    big = remaining >= 60 ? [String(Math.ceil(remaining / 60)), "min left"] : [String(remaining), "sec left"]
    sub = state?.paused ? `${fmtMMSS(remaining)} left` : `${fmtMMSS(remaining)} · ends ${fmtClock(now + remaining * 1000)}`
    rows = focus
      ? [
          ["Focus started", fmtClock(startedAt), "Lamp set upright"],
          ["Break up next", "", "Lay the lamp down to rest"],
        ]
      : [
          ["Break started", fmtClock(startedAt), "Lamp laid down"],
          ["Focus up next", "", "Stand the lamp up to focus"],
        ]
  } else if (alert) {
    const focusDone = mode === "alert_focus"
    eyebrow = state?.blinking ? "The lamp is breathing" : "Time’s up"
    big = [String(Math.round(duration / 60) || ""), focusDone ? "min done" : "min break done"]
    if (!duration) big = ["", "Time’s up"]
    sub = focusDone ? "Lay the lamp down to start your break" : "Stand the lamp up to focus again"
    rows = [
      ["Noticed in", fmtMMSS(sinceAlert), focusDone ? "Lay it down when you see the light" : "Stand it up when you see the light"],
    ]
  }

  return (
    <>
      <section className="c-hero" aria-label="Lamp status">
        <div className="c-glow" aria-hidden="true" />
        <HeroTop online={online} state={state} />
        <div className="c-hero-body">
          <p className="c-eyebrow">{eyebrow}</p>
          <p className="c-lamp-id">NEMO01</p>
          <h1 className="c-big" aria-live="polite">
            {big[0] && <span className="c-num">{big[0]}</span>}
            <span className="c-big-word">{big[1]}</span>
          </h1>
          <p className="c-sub">{sub}</p>
        </div>
        <div className="c-glass-list">
          {rows.map(([a, b, c], i) => (
            <div key={a} className="c-glass" data-dim={i > 0 ? "yes" : "no"}>
              <span className="c-ring" aria-hidden="true" />
              <div>
                <p className="c-glass-k">{a}</p>
                <p className="c-glass-v">{c}</p>
              </div>
              {b && <span className="c-glass-t">{b}</span>}
            </div>
          ))}
        </div>
        <span className="c-handle" aria-hidden="true" />
      </section>

      <div className="c-panel">
        <h2 className="c-section">Lamp control</h2>
        <BrightnessCard state={state} send={send} />

        <div className="c-actions">
          {state?.paused ? (
            <ActionTile icon="play" label="Resume" hint="Continue the timer" disabled={!online || !running} onClick={() => send("resume", {}, "Resumed")} />
          ) : (
            <ActionTile icon="pause" label="Pause" hint="Freeze the time" disabled={!online || !running} onClick={() => send("pause", {}, "Paused")} />
          )}
          <ActionTile icon="restart" label="Restart" hint="From the top" disabled={!online || !running} onClick={() => send("restart", {}, "Restarted")} />
          <ActionTile
            icon="stop"
            label="Stop blink"
            hint={state?.blinking ? "The lamp is blinking" : "Only when time is up"}
            dark={Boolean(state?.blinking)}
            disabled={!online || !state?.blinking}
            onClick={() => send("stop_blink", {}, "Blink stopped")}
          />
          <ActionTile icon="blink" label="Test blink" hint="Breathe 3 times" disabled={!online} onClick={() => send("test_blink", {}, "Watch the lamp")} />
        </div>

        <TiltCard state={state} readings={readings} />

        {lampLink.demo && <DemoCard />}
      </div>
    </>
  )
}

function BrightnessCard({ state, send }: { state: LampState | null; send: SendFn }) {
  const [target, setTarget] = useState<"focus" | "break">("focus")
  const [values, setValues] = useState({ focus: 80, break: 30 })
  const dragging = useRef(false)

  // 램프가 알려주는 현재 모드의 밝기로 맞춤 (드래그 중에는 건드리지 않음)
  useEffect(() => {
    if (!state || dragging.current) return
    const key = state.mode === "break" || state.mode === "alert_break" ? "break" : "focus"
    setValues((v) => (v[key] === state.brightness ? v : { ...v, [key]: state.brightness }))
  }, [state])

  return (
    <div className="c-card">
      <div className="c-card-head">
        <div className="c-tabs" role="tablist" aria-label="Brightness for">
          {(["focus", "break"] as const).map((k) => (
            <button key={k} role="tab" aria-selected={target === k} className="c-tab" onClick={() => setTarget(k)}>
              {k === "focus" ? "Focus" : "Break"}
            </button>
          ))}
        </div>
        <span className="c-card-note">Drag to set</span>
      </div>
      <TickDial
        value={values[target]}
        min={0}
        max={100}
        unit="Bright"
        label={`${target} brightness`}
        gap={8}
        onChange={(v) => {
          dragging.current = true
          setValues((s) => ({ ...s, [target]: v }))
        }}
        onCommit={(v) => {
          dragging.current = false
          void send("brightness", { mode: target, value: v }, `${target === "focus" ? "Focus" : "Break"} light ${v}%`)
        }}
      />
    </div>
  )
}

const ICONS: Record<string, string> = {
  pause: "M8 5v14M16 5v14",
  play: "M8 5l11 7-11 7z",
  restart: "M4 12a8 8 0 1 0 3-6.2M4 4v4h4",
  stop: "M6 6h12v12H6z",
  blink: "M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",
}

function ActionTile({
  icon,
  label,
  hint,
  disabled,
  dark,
  onClick,
}: {
  icon: keyof typeof ICONS
  label: string
  hint: string
  disabled?: boolean
  dark?: boolean
  onClick: () => void
}) {
  return (
    <button className="c-tile" data-dark={dark ? "yes" : "no"} disabled={disabled} onClick={onClick}>
      <span className="c-tile-label">{label}</span>
      <span className="c-tile-hint">{hint}</span>
      <span className="c-tile-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="18" height="18">
          <path d={ICONS[icon]} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </button>
  )
}

// 기울기 센서 값: 기준선 위 = 포커스(파랑), 아래 = 브레이크(회색)
function TiltCard({ state, readings }: { state: LampState | null; readings: Reading[] }) {
  const th = state?.tilt_threshold ?? 0
  const top = Math.max(th * 2, ...readings.map((r) => r.v), 1) * 1.1
  const H = 120
  const thY = H - (th / top) * H
  const last = readings.at(-1)?.v

  return (
    <div className="c-card">
      <div className="c-card-head">
        <div>
          <p className="c-card-k">Tilt sensor</p>
          <p className="c-card-v">
            <span className="c-num">{last === undefined ? "—" : last.toFixed(1)}</span>
            <span className="c-card-unit">threshold {th.toFixed(1)}</span>
          </p>
        </div>
        <span className="c-posture" data-p={state?.posture ?? "lying"}>
          {state?.posture === "upright" ? "Upright → Focus" : "Lying → Break"}
        </span>
      </div>
      <div className="c-bars" style={{ height: H }} role="img" aria-label={`Tilt value ${last?.toFixed(1) ?? "none"}, threshold ${th}`}>
        {readings.map((r) => {
          const h = Math.min(H, (r.v / top) * H)
          const focusPart = Math.max(0, h - (H - thY))
          return (
            <span key={r.t} className="c-bar" style={{ height: h }}>
              <span className="c-bar-focus" style={{ height: focusPart }} />
            </span>
          )
        })}
        <span className="c-threshold" style={{ top: thY }} />
      </div>
      <p className="c-caption">Above the line is focus (upright). Below is break (lying). Updates every second.</p>
    </div>
  )
}

function DemoCard() {
  return (
    <div className="c-card c-card--demo">
      <p className="c-card-k">Demo mode · no lamp connected</p>
      <p className="c-caption">Add your Supabase URL and key in src/lib/supabase.ts to connect the real lamp.</p>
      <div className="c-demo-row">
        <button className="c-chip" onClick={() => lampLink.simulate?.("upright")}>Stand up</button>
        <button className="c-chip" onClick={() => lampLink.simulate?.("lying")}>Lay down</button>
        <button className="c-chip c-chip--dark" onClick={() => lampLink.simulate?.("skip")}>Skip to end</button>
      </div>
    </div>
  )
}

// ============================================================
// 탭 2: 기록
// ============================================================
function RecordsTab({
  sessions,
  now,
  online,
  state,
}: {
  sessions: Session[]
  now: number
  online: boolean
  state: LampState | null
}) {
  const focus = sessions.filter((s) => s.mode === "focus")
  const brk = sessions.filter((s) => s.mode === "break")
  const pomodoros = focus.filter((s) => s.completed).length
  const focusMin = Math.round(focus.reduce((a, s) => a + s.actual_s, 0) / 60)
  const breakMin = Math.round(brk.reduce((a, s) => a + s.actual_s, 0) / 60)
  const noticed = sessions.map((s) => s.noticed_s).filter((n): n is number => n !== null)
  const avgNoticed = noticed.length ? Math.round(noticed.reduce((a, b) => a + b, 0) / noticed.length) : null

  const timeline = useMemo(() => {
    if (!sessions.length) return null
    const items = sessions.map((s) => {
      const end = Date.parse(s.ended_at)
      return { ...s, start: end - s.actual_s * 1000, end }
    })
    const t0 = Math.min(...items.map((i) => i.start))
    const t1 = Math.max(now, ...items.map((i) => i.end))
    return { items, t0, t1 }
  }, [sessions, now])

  const today = new Date(now).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "long", year: "numeric" })

  return (
    <>
      <section className="c-hero c-hero--compact" aria-label="Records">
        <div className="c-glow" aria-hidden="true" />
        <HeroTop online={online} state={state} />
        <div className="c-search">{today}</div>
      </section>

      <div className="c-panel">
        <h2 className="c-section">Focus time</h2>
        <div className="c-stats">
          <Stat label="Pomodoros" value={String(pomodoros)} dark />
          <Stat label="Focus (min)" value={String(focusMin)} />
          <Stat label="Break (min)" value={String(breakMin)} />
          <Stat label="Noticed (s)" value={avgNoticed === null ? "—" : String(avgNoticed)} hint="avg after the light" />
        </div>

        <div className="c-card">
          <p className="c-card-k">Today</p>
          {timeline ? (
            <>
              <div className="c-timeline" role="img" aria-label="Focus and break sessions today">
                {timeline.items.map((i) => (
                  <span
                    key={i.id}
                    className="c-seg"
                    data-mode={i.mode}
                    style={{
                      left: `${((i.start - timeline.t0) / (timeline.t1 - timeline.t0)) * 100}%`,
                      width: `${Math.max(0.8, ((i.end - i.start) / (timeline.t1 - timeline.t0)) * 100)}%`,
                    }}
                  />
                ))}
              </div>
              <div className="c-axis">
                <span>{fmtClock(timeline.t0)}</span>
                <span>{fmtClock(timeline.t1)}</span>
              </div>
              <div className="c-legend">
                <span data-mode="focus">Focus · upright</span>
                <span data-mode="break">Break · lying</span>
              </div>
            </>
          ) : (
            <p className="c-caption">No sessions yet today. Stand the lamp up to start.</p>
          )}
        </div>

        <h2 className="c-section">Today’s sessions</h2>
        <div className="c-list">
          {[...sessions].reverse().map((s, idx) => (
            <div key={s.id} className="c-card c-session">
              <p className="c-card-k">No.{String(sessions.length - idx).padStart(2, "0")}</p>
              <p className="c-session-title">
                {s.mode === "focus" ? "Focus" : "Break"} {Math.round(s.actual_s / 60)} min {s.completed ? "done" : "stopped early"}
              </p>
              <div className="c-session-row">
                <span>{s.noticed_s === null ? "not timed out" : "noticed in"}</span>
                <span className="c-num">{s.noticed_s === null ? fmtClock(Date.parse(s.ended_at)) : fmtMMSS(s.noticed_s)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}

function Stat({ label, value, hint, dark }: { label: string; value: string; hint?: string; dark?: boolean }) {
  return (
    <div className="c-stat" data-dark={dark ? "yes" : "no"}>
      <p className="c-stat-k">{label}</p>
      <p className="c-stat-v c-num">{value}</p>
      {hint && <p className="c-stat-h">{hint}</p>}
    </div>
  )
}

// ============================================================
// 탭 3: 타이머 설정
// ============================================================
function SetupTab({ state, online, send }: { state: LampState | null; online: boolean; send: SendFn }) {
  const [target, setTarget] = useState<"focus" | "break">("focus")
  const [mins, setMins] = useState({ focus: 25, break: 5 })
  const presets = target === "focus" ? [15, 25, 45, 60] : [3, 5, 10, 15]

  return (
    <>
      <section className="c-hero c-hero--compact" aria-label="Timer setup">
        <div className="c-glow" aria-hidden="true" />
        <HeroTop online={online} state={state} />
        <div className="c-search">
          {mins.focus} min focus · {mins.break} min break
        </div>
      </section>

      <div className="c-panel">
        <h2 className="c-section">Timer</h2>
        <div className="c-card">
          <div className="c-card-head">
            <div className="c-tabs" role="tablist" aria-label="Set time for">
              {(["focus", "break"] as const).map((k) => (
                <button key={k} role="tab" aria-selected={target === k} className="c-tab" onClick={() => setTarget(k)}>
                  {k === "focus" ? "Focus" : "Break"}
                </button>
              ))}
            </div>
          </div>
          <TickDial
            value={mins[target]}
            min={1}
            max={target === "focus" ? 90 : 30}
            unit="min"
            label={`${target} minutes`}
            onChange={(v) => setMins((m) => ({ ...m, [target]: v }))}
            onCommit={(v) => setMins((m) => ({ ...m, [target]: v }))}
          />
          <div className="c-presets">
            {presets.map((p) => (
              <button key={p} className="c-chip" data-on={mins[target] === p ? "yes" : "no"} onClick={() => setMins((m) => ({ ...m, [target]: p }))}>
                {p}m
              </button>
            ))}
          </div>
        </div>

        <button
          className="c-primary"
          onClick={() => send("durations", { focus_min: mins.focus, break_min: mins.break }, "Saved. Applies from the next timer.")}
        >
          Apply to lamp
        </button>

        <div className="c-hint">
          <div>
            <p className="c-hint-k">Set the lamp upright to start</p>
            <p className="c-hint-v">No button needed. The tilt sensor starts the timer.</p>
          </div>
          <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
            <path d="M6 3h12M6 21h12M7 3c0 6 5 7 5 9s-5 3-5 9M17 3c0 6-5 7-5 9s5 3 5 9" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
        </div>
      </div>
    </>
  )
}

// ============================================================
// 하단 내비
// ============================================================
const NAV: { id: Tab | "about"; label: string; d: string }[] = [
  { id: "timer", label: "Timer", d: "M6 3h12M6 21h12M7 3c0 6 5 7 5 9s-5 3-5 9M17 3c0 6-5 7-5 9s5 3 5 9" },
  { id: "records", label: "Records", d: "M5 20V12M12 20V5M19 20v-6" },
  { id: "setup", label: "Setup", d: "M4 7h10M18 7h2M4 17h4M12 17h8M16 5v4M10 15v4" },
  { id: "about", label: "About", d: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 7.5v.5" },
]

function BottomNav({ tab, onTab }: { tab: Tab; onTab: (t: Tab) => void }) {
  return (
    <nav className="c-nav" aria-label="App sections">
      {NAV.map((n) => (
        <button
          key={n.id}
          className="c-nav-item"
          aria-current={tab === n.id ? "page" : undefined}
          onClick={() => (n.id === "about" ? (window.location.hash = "#/about") : onTab(n.id))}
        >
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
            <path d={n.d} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          </svg>
          <span>{n.label}</span>
        </button>
      ))}
    </nav>
  )
}
