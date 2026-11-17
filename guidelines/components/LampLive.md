# LampLive

센서값에 따라 빛나는 NEMO LIGHT 정면 렌더. 실제 램프의 디지털 쌍둥이. 라이브 패널 왼쪽.

- 이미지 `nemo-front.avif` (투명 배경). 높이 min(52vh, 420px)
- level = clamp((value − SENSOR_MIN) / (SENSOR_MAX − SENSOR_MIN), 0, 1) → `--level`
- 밝기 0.35 + 0.75 × level, 빛 drop-shadow level × 56px `--glow`
- 전원 OFF: 밝기 0.3, 흑백, 빛 없음
- 아래 현재값 `t-num` (천 단위 콤마, 없으면 "—"), 그 아래 `t-caption` "센서값, 밝기 NN%" 또는 "센서값, 조명 꺼짐"
- `role="img"`, `aria-label="조명 밝기 NN%"`, 꺼지면 "조명 꺼짐"
