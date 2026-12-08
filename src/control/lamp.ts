// NEMO LIGHT 조작 앱 데이터 연결
// - 실제: ESP32가 Supabase lamp_state를 1초마다 갱신 → 여기서 실시간으로 받음
//         버튼을 누르면 commands에 한 줄 추가 → ESP32가 0.7초 안에 읽어 실행
// - 데모: Supabase 키가 없으면(IS_DEMO) 브라우저 안에서 램프를 흉내 냄
import type { RealtimeChannel } from "@supabase/supabase-js"
import { db, IS_DEMO } from "../lib/supabase"

export const LAMP_ID = "nemo01"
export const OFFLINE_AFTER_MS = 6000

export type Mode = "idle" | "focus" | "break" | "alert_focus" | "alert_break"
export type Posture = "upright" | "lying"

export type LampState = {
  lamp_id: string
  mode: Mode
  posture: Posture
  tilt_value: number
  tilt_threshold: number
  remaining_s: number
  duration_s: number
  ends_at: number | null
  brightness: number
  paused: boolean
  blinking: boolean
  updated_at: string
}

export type Session = {
  id: number
  mode: "focus" | "break"
  planned_s: number
  actual_s: number
  completed: boolean
  noticed_s: number | null
  ended_at: string
}

export type CommandType =
  | "stop_blink"
  | "pause"
  | "resume"
  | "restart"
  | "brightness"
  | "durations"
  | "threshold"
  | "test_blink"

export type Handlers = {
  onState: (state: LampState) => void
  onSessions: (sessions: Session[]) => void
}

export interface LampLink {
  readonly demo: boolean
  start(handlers: Handlers): () => void
  send(type: CommandType, value?: Record<string, unknown>): Promise<boolean>
  simulate?: (action: "upright" | "lying" | "skip") => void
}

function startOfToday(): string {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d.toISOString()
}

// ------------------------------------------------------------
// 실제 Supabase 연결
// ------------------------------------------------------------
function createSupabaseLink(): LampLink {
  return {
    demo: false,
    start({ onState, onSessions }) {
      let alive = true
      let sessions: Session[] = []

      const loadState = async () => {
        const { data } = await db
          .from("lamp_state")
          .select("*")
          .eq("lamp_id", LAMP_ID)
          .maybeSingle()
        if (alive && data) onState(data as LampState)
      }
      const loadSessions = async () => {
        const { data } = await db
          .from("sessions")
          .select("*")
          .eq("lamp_id", LAMP_ID)
          .gte("ended_at", startOfToday())
          .order("ended_at", { ascending: true })
        if (alive && data) {
          sessions = data as Session[]
          onSessions(sessions)
        }
      }
      void loadState()
      void loadSessions()

      const channel: RealtimeChannel = db
        .channel(`lamp-${LAMP_ID}`)
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "lamp_state", filter: `lamp_id=eq.${LAMP_ID}` },
          (payload) => {
            if (alive && payload.new && "mode" in payload.new) onState(payload.new as LampState)
          },
        )
        .on(
          "postgres_changes",
          { event: "INSERT", schema: "public", table: "sessions", filter: `lamp_id=eq.${LAMP_ID}` },
          (payload) => {
            if (!alive) return
            sessions = [...sessions, payload.new as Session]
            onSessions(sessions)
          },
        )
        .subscribe()

      // 실시간이 꺼져 있어도 동작하도록 3초마다 한 번 더 확인
      const poll = setInterval(() => void loadState(), 3000)
      const sessionPoll = setInterval(() => void loadSessions(), 30000)

      return () => {
        alive = false
        clearInterval(poll)
        clearInterval(sessionPoll)
        void db.removeChannel(channel)
      }
    },
    async send(type, value = {}) {
      const { error } = await db.from("commands").insert({ lamp_id: LAMP_ID, type, value })
      return !error
    },
  }
}

// ------------------------------------------------------------
// 데모: 펌웨어(nemo_light.ino)와 같은 규칙으로 동작하는 가짜 램프
// ------------------------------------------------------------
function createDemoLink(): LampLink {
  const THRESHOLD = 17.5
  let focusS = 25 * 60
  let breakS = 5 * 60
  let focusB = 80
  let breakB = 30

  let mode: Mode = "idle"
  let posture: Posture = "lying"
  let phaseStart = Date.now()
  let phaseDur = focusS
  let pausedAt = 0
  let pausedTotal = 0
  let paused = false
  let alertStart = 0
  let silenced = false
  let noticed = -1
  let testUntil = 0
  let nextId = 1

  const now = Date.now()
  const at = (minAgo: number) => new Date(now - minAgo * 60000).toISOString()
  let sessions: Session[] = [
    { id: nextId++, mode: "focus", planned_s: 1500, actual_s: 1500, completed: true, noticed_s: 9, ended_at: at(95) },
    { id: nextId++, mode: "break", planned_s: 300, actual_s: 300, completed: true, noticed_s: 21, ended_at: at(90) },
    { id: nextId++, mode: "focus", planned_s: 1500, actual_s: 1500, completed: true, noticed_s: 14, ended_at: at(64) },
    { id: nextId++, mode: "break", planned_s: 300, actual_s: 240, completed: false, noticed_s: null, ended_at: at(60) },
    { id: nextId++, mode: "focus", planned_s: 1500, actual_s: 1500, completed: true, noticed_s: 12, ended_at: at(34) },
    { id: nextId++, mode: "break", planned_s: 300, actual_s: 300, completed: true, noticed_s: 25, ended_at: at(29) },
  ]

  let handlers: Handlers | null = null

  const elapsed = () => {
    const t = Date.now()
    return Math.floor((t - phaseStart - pausedTotal - (paused ? t - pausedAt : 0)) / 1000)
  }
  const remaining = () =>
    mode === "focus" || mode === "break" ? Math.max(0, phaseDur - elapsed()) : 0

  const startPhase = (m: "focus" | "break") => {
    mode = m
    phaseStart = Date.now()
    pausedTotal = 0
    paused = false
    phaseDur = m === "focus" ? focusS : breakS
    silenced = false
    noticed = -1
  }
  const log = (m: "focus" | "break", completed: boolean, n: number | null) => {
    sessions = [
      ...sessions,
      {
        id: nextId++,
        mode: m,
        planned_s: phaseDur,
        actual_s: completed ? phaseDur : elapsed(),
        completed,
        noticed_s: n,
        ended_at: new Date().toISOString(),
      },
    ]
    handlers?.onSessions(sessions)
  }
  const noticedNow = () => (noticed >= 0 ? noticed : Math.floor((Date.now() - alertStart) / 1000))

  const setPosture = (p: Posture) => {
    if (p === posture) return
    posture = p
    if (p === "upright") {
      if (mode === "idle") startPhase("focus")
      else if (mode === "break") { log("break", false, null); startPhase("focus") }
      else if (mode === "alert_break") { log("break", true, noticedNow()); startPhase("focus") }
    } else {
      if (mode === "focus") { log("focus", false, null); startPhase("break") }
      else if (mode === "alert_focus") { log("focus", true, noticedNow()); startPhase("break") }
    }
    emit()
  }

  const tick = () => {
    if ((mode === "focus" || mode === "break") && !paused && remaining() === 0) {
      mode = mode === "focus" ? "alert_focus" : "alert_break"
      alertStart = Date.now()
      silenced = false
      noticed = -1
    }
    emit()
  }

  const emit = () => {
    const r = remaining()
    const isAlert = mode === "alert_focus" || mode === "alert_break"
    const base = posture === "upright" ? 72 : 6
    handlers?.onState({
      lamp_id: LAMP_ID,
      mode,
      posture,
      tilt_value: Math.max(0, base + (Math.random() - 0.5) * 6),
      tilt_threshold: THRESHOLD,
      remaining_s: r,
      duration_s: mode === "focus" || mode === "break" ? phaseDur : 0,
      ends_at:
        (mode === "focus" || mode === "break") && !paused ? Math.floor(Date.now() / 1000) + r : null,
      brightness: mode === "break" || mode === "alert_break" ? breakB : focusB,
      paused,
      blinking: (isAlert && !silenced) || Date.now() < testUntil,
      updated_at: new Date().toISOString(),
    })
  }

  return {
    demo: true,
    start(h) {
      handlers = h
      h.onSessions(sessions)
      emit()
      const timer = setInterval(tick, 1000)
      return () => {
        clearInterval(timer)
        handlers = null
      }
    },
    async send(type, value = {}) {
      const v = value as Record<string, number | string>
      const t = Date.now()
      if (type === "stop_blink") {
        if (mode === "alert_focus" || mode === "alert_break") {
          if (noticed < 0) noticed = Math.floor((t - alertStart) / 1000)
          silenced = true
        }
        testUntil = 0
      } else if (type === "pause") {
        if ((mode === "focus" || mode === "break") && !paused) { paused = true; pausedAt = t }
      } else if (type === "resume") {
        if (paused) { pausedTotal += t - pausedAt; paused = false }
      } else if (type === "restart") {
        if (mode === "focus" || mode === "break") startPhase(mode)
      } else if (type === "brightness") {
        if (v.mode === "break") breakB = Number(v.value)
        else focusB = Number(v.value)
      } else if (type === "durations") {
        if (Number(v.focus_min) >= 1) focusS = Number(v.focus_min) * 60
        if (Number(v.break_min) >= 1) breakS = Number(v.break_min) * 60
      } else if (type === "test_blink") {
        testUntil = t + 6000
      }
      emit()
      return true
    },
    simulate(action) {
      if (action === "skip") {
        if (mode === "focus" || mode === "break") {
          phaseStart -= remaining() * 1000
          tick()
        }
        return
      }
      setPosture(action)
    },
  }
}

export const lampLink: LampLink = IS_DEMO ? createDemoLink() : createSupabaseLink()
