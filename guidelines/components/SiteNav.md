# SiteNav

상단 고정 내비게이션.

- 왼쪽 워드마크 "NEMO LIGHT" (15px 600, `#top` 링크)
- 가운데 앵커 링크 4개 (웹만): 제품, 라이브, 시뮬레이션, 제작. `t-label` `--ink-muted`, hover `--ink`
- 오른쪽:
  - **테마 알약**: `--surface` 면, `--radius-pill`. [앰버 점] + "라이트" 또는 "다크" + `--ink-muted` "충돌 N". 누르면 테마를 직접 바꾼다. `aria-label="지금 라이트 모드, 눌러서 바꾸기"`
  - **자동 전환 스위치**: 투명 알약, `role="switch"`, "자동 전환 켬" / "자동 전환 끔". 끄면 충돌해도 테마가 바뀌지 않는다
- 바탕 `color-mix(--bg 82%, transparent)` + blur 16px
