# AppShell

전체 레이아웃과 상태 (`App.tsx`).

## 상태
```ts
const [status, setStatus] = useState<Status>("disconnected") // 센서 연결
const [power, setPower] = useState(false)                     // LED 전원
const [readings, setReadings] = useState<Reading[]>([])       // 최근 센서값
const [theme, setTheme] = useState<Theme>("light")            // 라이트, 다크
const [hits, setHits] = useState(0)                           // 벽 충돌 횟수
const [autoTheme, setAutoTheme] = useState(true)              // 충돌 시 자동 전환
```
- `theme`이 바뀌면 `document.documentElement.dataset.theme = theme`
- `handleHit(count)`: TiltDemo가 새 충돌마다 부른다. `autoTheme`이고 마지막 전환에서 `THEME_MIN_INTERVAL` 이상 지났으면 테마를 뒤집는다
- 최신 센서값 = `readings.at(-1)?.value`. LampLive와 TiltDemo가 같이 쓴다

## 레이아웃
- SiteNav는 `<main>` 밖, 화면 위에 고정(sticky). 높이 64, 바탕은 `--bg` 82% + blur
- `<main class="page">` 최대 폭 1280 가운데. 섹션 사이 모바일 96, 웹 128
- 순서: Hero → SpecRow → 라이브 패널(`#live`) → TiltDemo(`#simulation`) → Story → ProcessCards(`#build`) → Footer
- 섹션 제목은 `t-h2`, 그 아래 설명 `t-body` `--ink-muted` 최대 폭 560, 내용과 32 간격

## 라이브 패널
- `<section id="live" aria-label="라이브 조명">`. 제목 "지금, 램프의 상태", 데이터 흐름 설명
- 데모 모드면 설명 아래 `t-caption` "지금은 데모 데이터로 표시 중입니다"
- 무대 카드 `.live-card`: `--stage` 바탕, `--radius-card`. 웹 2열(LampLive : 컨트롤과 차트 = 0.8 : 1.2), 모바일 1열
