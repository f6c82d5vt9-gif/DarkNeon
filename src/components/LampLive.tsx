import type { CSSProperties } from "react"
import { SENSOR_MAX, SENSOR_MIN } from "../product"

type LampLiveProps = {
  value?: number
  power: boolean
}

type LampStyle = CSSProperties & { "--level": number }

// 센서값에 따라 빛나는 NEMO LIGHT 정면 렌더 (실제 조명의 디지털 쌍둥이)
export function LampLive({ value, power }: LampLiveProps) {
  const raw = value === undefined ? 0 : (value - SENSOR_MIN) / (SENSOR_MAX - SENSOR_MIN)
  const level = Math.min(1, Math.max(0, raw))
  const brightness = Math.round(level * 100)

  return (
    <div className="lamp-live">
      <div
        className="lamp"
        data-power={power ? "on" : "off"}
        style={{ "--level": level } as LampStyle}
        role="img"
        aria-label={power ? `조명 밝기 ${brightness}%` : "조명 꺼짐"}
      >
        <img src={`${import.meta.env.BASE_URL}images/nemo/nemo-front.avif`} alt="" />
      </div>
      <div className="lamp-readout">
        <p className="lamp-value t-num">
          {value === undefined ? "—" : value.toLocaleString("ko-KR")}
        </p>
        <p className="lamp-caption t-caption">
          {power ? `센서값, 밝기 ${brightness}%` : "센서값, 조명 꺼짐"}
        </p>
      </div>
    </div>
  )
}
