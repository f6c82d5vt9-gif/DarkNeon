import { useCallback, useEffect, useRef, useState } from "react"
import { ConnectionControl } from "./components/ConnectionControl"
import { Hero } from "./components/Hero"
import { LampLive } from "./components/LampLive"
import { PowerToggle } from "./components/PowerToggle"
import { ProcessCards } from "./components/ProcessCards"
import { SensorChart } from "./components/SensorChart"
import { SiteNav } from "./components/SiteNav"
import { SpecRow } from "./components/SpecRow"
import { Story } from "./components/Story"
import { TiltDemo } from "./components/TiltDemo"
import {
  connectSensor,
  disconnectSensor,
  loadPower,
  setLedPower,
  type Reading,
  type Status,
} from "./lib/device"
import { IS_DEMO } from "./lib/supabase"
import { MAX_POINTS, PRODUCT, THEME_MIN_INTERVAL } from "./product"

export type Theme = "light" | "dark"

export default function App() {
  const [status, setStatus] = useState<Status>("disconnected")
  const [power, setPower] = useState(false)
  const [readings, setReadings] = useState<Reading[]>([])
  const [theme, setTheme] = useState<Theme>("light")
  const [hits, setHits] = useState(0)
  const [autoTheme, setAutoTheme] = useState(true)
  const lastFlip = useRef(0)
  const autoRef = useRef(autoTheme)
  autoRef.current = autoTheme

  useEffect(() => {
    document.title = PRODUCT.name
    void loadPower().then(setPower)
    return () => {
      void disconnectSensor()
    }
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  // 큐브가 벽에 부딪힐 때마다 라이트와 다크를 바꾼다
  const handleHit = useCallback((count: number) => {
    setHits(count)
    if (!autoRef.current) return
    const now = performance.now()
    if (now - lastFlip.current < THEME_MIN_INTERVAL) return
    lastFlip.current = now
    setTheme((current) => (current === "light" ? "dark" : "light"))
  }, [])

  async function handleConnect() {
    await connectSensor({
      onInit: setReadings,
      onReading: (row) => {
        setReadings((current) => [...current, row].slice(-MAX_POINTS))
      },
      onStatus: setStatus,
    })
  }

  async function handleDisconnect() {
    await disconnectSensor()
    setStatus("disconnected")
  }

  async function handlePowerChange(nextPower: boolean) {
    const previousPower = power
    setPower(nextPower)
    const succeeded = await setLedPower(nextPower)
    if (!succeeded) setPower(previousPower)
    return succeeded
  }

  const latest = readings.at(-1)?.value

  return (
    <>
      <SiteNav
        theme={theme}
        hits={hits}
        autoTheme={autoTheme}
        onToggleTheme={() =>
          setTheme((current) => (current === "light" ? "dark" : "light"))
        }
        onToggleAuto={() => setAutoTheme((on) => !on)}
      />
      <main className="page">
        <Hero />
        <SpecRow />
        <section className="live" id="live" aria-label="라이브 조명">
          <div className="section-head">
            <h2 className="t-h2">지금, 램프의 상태</h2>
            <p className="section-lead t-body">
              기울기 센서(MPU6050) → ESP32 → Supabase → 이 화면. 램프를
              기울이면 화면 속 NEMO LIGHT도 같이 밝아집니다.
            </p>
            {IS_DEMO && (
              <p className="demo-note t-caption">
                지금은 데모 데이터로 표시 중입니다
              </p>
            )}
          </div>
          <div className="live-card">
            <LampLive value={latest} power={power} />
            <div className="live-side">
              <div className="live-controls">
                <ConnectionControl
                  status={status}
                  onConnect={handleConnect}
                  onDisconnect={handleDisconnect}
                />
                <PowerToggle power={power} onChange={handlePowerChange} />
              </div>
              <SensorChart readings={readings} />
            </div>
          </div>
        </section>
        <TiltDemo value={latest} status={status} onHit={handleHit} />
        <Story theme={theme} />
        <ProcessCards />
      </main>
      <footer className="site-footer t-caption">
        <span>{PRODUCT.name}</span>
        <span>디자인 프로토타입핑 2026</span>
      </footer>
    </>
  )
}
