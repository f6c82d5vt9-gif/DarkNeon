import { useEffect, useRef, useState } from "react"
import type { Status } from "../lib/device"
import { SENSOR_MAX, SENSOR_MIN } from "../product"

type TiltDemoProps = {
  value?: number
  status: Status
  onHit: (hits: number) => void
}

// Unity 기울판(public/nemo-web)이 초당 20번 보내는 값
type NemoMessage = {
  type: "nemo"
  led: number
  hits: number
  level: number
}

function isNemoMessage(data: unknown): data is NemoMessage {
  return (
    typeof data === "object" &&
    data !== null &&
    (data as NemoMessage).type === "nemo" &&
    typeof (data as NemoMessage).hits === "number"
  )
}

export function TiltDemo({ value, status, onHit }: TiltDemoProps) {
  const frame = useRef<HTMLIFrameElement>(null)
  const lastHits = useRef(0)
  const onHitRef = useRef(onHit)
  onHitRef.current = onHit
  const [hits, setHits] = useState(0)
  const [flash, setFlash] = useState(0)

  // Unity → 페이지: 충돌 횟수, 번쩍임 세기
  useEffect(() => {
    function handleMessage(event: MessageEvent) {
      if (event.source !== frame.current?.contentWindow) return
      if (!isNemoMessage(event.data)) return
      const nextHits = event.data.hits
      // 큐브가 벽에 새로 부딪힌 순간만 알린다
      if (nextHits > lastHits.current) onHitRef.current(nextHits)
      lastHits.current = nextHits
      setHits(nextHits)
      setFlash(event.data.led)
    }
    window.addEventListener("message", handleMessage)
    return () => window.removeEventListener("message", handleMessage)
  }, [])

  // 페이지 → Unity: 센서가 연결되면 실제 센서값으로 판을 기울인다
  const following = status === "connected" && value !== undefined
  useEffect(() => {
    if (!following || value === undefined) return
    const level = Math.min(
      1,
      Math.max(0, (value - SENSOR_MIN) / (SENSOR_MAX - SENSOR_MIN)),
    )
    frame.current?.contentWindow?.postMessage(
      { type: "nemo-level", value: level },
      "*",
    )
  }, [following, value])

  return (
    <section
      className="demo-section"
      id="simulation"
      aria-label="기울판 시뮬레이션"
    >
      <div className="section-head">
        <h2 className="t-h2">기울이면, 부딪히고, 밝아진다</h2>
        <p className="section-lead t-body">
          판이 기울면 네모 큐브가 미끄러져 벽에 부딪히고, 부딪힌 세기만큼
          조명이 번쩍입니다. 부딪힐 때마다 이 페이지도 라이트와 다크를 오갑니다.
        </p>
      </div>
      <div className="stage-card">
        <iframe
          ref={frame}
          className="demo-frame"
          src={`${import.meta.env.BASE_URL}nemo-web/index.html`}
          title="NEMO LIGHT 기울판 시뮬레이션"
          loading="lazy"
        />
        <div className="stage-bar">
          <p className="demo-status t-label" role="status">
            <span
              className={`status-dot${following ? " status-dot--on" : ""}`}
              aria-hidden="true"
            />
            {following
              ? "센서값으로 기울이는 중"
              : "자동으로 기울이는 중, 화면을 위아래로 끌면 직접 기울일 수 있습니다"}
          </p>
          <div className="stage-stats">
            <p className="stage-stat">
              <span className="t-num-sm">{hits.toLocaleString("ko-KR")}</span>
              <span className="t-caption">벽 충돌</span>
            </p>
            <p className="stage-stat">
              <span className="t-num-sm">{Math.round(flash * 100)}%</span>
              <span className="t-caption">번쩍임</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
