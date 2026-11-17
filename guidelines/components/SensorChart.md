# SensorChart

센서값 실시간 선 그래프. 라이브 패널 오른쪽, 컨트롤 아래. 라이브러리 없이 SVG.

- 폭은 컨테이너 실제 폭 (ResizeObserver), 높이 `--chart-height` 180
- 그리드 3줄(0, 중간, 최대) `--stage-line`, 눈금 숫자와 축("−60s", "지금") `--stage-muted` 12px
- 선 `--glow` 2.5px, round. 센서값은 램프 빛이라 앰버
- 데이터 없음: "센서를 연결하면 값이 여기에 그려집니다." `--stage-muted` 가운데
- `role="img"`, `aria-label="센서값 추이, 현재 N"`
