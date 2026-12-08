import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react"

type TickDialProps = {
  value: number
  min: number
  max: number
  unit: string
  label: string
  gap?: number // 눈금 1칸 = 몇 px
  onChange: (value: number) => void // 드래그 중 (화면만)
  onCommit: (value: number) => void // 손을 뗐을 때 (램프로 전송)
}

// 가운데 파란 기준선은 고정, 눈금자가 좌우로 움직이는 다이얼
export function TickDial({ value, min, max, unit, label, gap = 12, onChange, onCommit }: TickDialProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(320)
  const drag = useRef<{ x: number; start: number } | null>(null)
  const latest = useRef(value)
  latest.current = value

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () => setWidth(el.clientWidth || 320)
    update()
    const ob = new ResizeObserver(update)
    ob.observe(el)
    return () => ob.disconnect()
  }, [])

  const clamp = (v: number) => Math.min(max, Math.max(min, Math.round(v)))

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { x: e.clientX, start: latest.current }
  }
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return
    const next = clamp(drag.current.start - (e.clientX - drag.current.x) / gap)
    if (next !== latest.current) onChange(next)
  }
  const onPointerUp = () => {
    if (!drag.current) return
    drag.current = null
    onCommit(latest.current)
  }
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 5 : 1
    let next = latest.current
    if (e.key === "ArrowRight" || e.key === "ArrowUp") next = clamp(next + step)
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") next = clamp(next - step)
    else return
    e.preventDefault()
    onChange(next)
    onCommit(next)
  }

  const ticks = []
  for (let v = min; v <= max; v++) {
    const x = width / 2 + (v - value) * gap
    if (x < -gap || x > width + gap) continue
    const major = v % 5 === 0
    ticks.push(
      <span
        key={v}
        className={`c-tick${major ? " c-tick--major" : ""}`}
        style={{ transform: `translateX(${x - 1}px)` }}
      />,
    )
  }

  return (
    <div className="c-dial">
      <p className="c-dial-label">
        <span className="c-num">{value}</span>
        <span className="c-dial-unit">{unit}</span>
      </p>
      <div
        ref={ref}
        className="c-dial-ruler"
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={`${value} ${unit}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onKeyDown={onKeyDown}
      >
        {ticks}
        <span className="c-dial-indicator" aria-hidden="true" />
      </div>
    </div>
  )
}
