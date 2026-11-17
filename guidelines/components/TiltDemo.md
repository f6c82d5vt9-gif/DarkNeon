# TiltDemo

NEMO LIGHT 기울판 시뮬레이션. Unity로 만든 기울판 씬을 WebGL로 빌드해 `public/nemo-web/`에 두고 iframe으로 띄운다. 판이 기울면 네모 큐브가 미끄러져 벽에 부딪히고, 부딪힌 세기만큼 조명이 번쩍인다.

- 위치: AppShell 맨 아래, 전체 폭. `<section aria-label="기울판 시뮬레이션">`. 소제목 없음
- 화면: `<iframe class="demo-frame">` 폭 100%, 비율 모바일 `--demo-ratio`(4:3), 웹 `--demo-ratio-wide`(16:9). 테두리 없음, 라운드 없음, 바탕 `--surface`. Unity 카메라 배경도 #000000이라 페이지와 이어진다
- iframe 아래 설명(`t-body`, `--ink-muted`)과 상태(`t-label`, `--ink`), 횟수(`t-caption`, `--ink-muted`). 웹은 설명 왼쪽, 상태 오른쪽 정렬
- 상태는 글자로:
  - 센서 연결됨 + 값 있음: "센서값으로 기울이는 중"
  - 그 외: "자동으로 기울이는 중, 화면을 위아래로 끌면 직접 기울일 수 있습니다"
- Unity 화면 안에는 글자를 띄우지 않는다 (WebGL에는 한글 글꼴이 없고, 글자는 페이지가 Pretendard로 표시)

## 데이터 (postMessage)

| 방향 | 메시지 | 내용 |
| --- | --- | --- |
| 페이지 → Unity | `{ type: "nemo-level", value: 0~1 }` | 센서 연결 중일 때 최신 센서값을 SENSOR_MIN~MAX로 정규화해 보낸다. 판 각도 = (value − 0.5) × 2 × 20° |
| 페이지 → Unity | `{ type: "nemo-auto", value: 0 또는 1 }` | 자동 데모 끄기, 켜기 |
| Unity → 페이지 | `{ type: "nemo", led, hits, level }` | 초당 20번. led는 번쩍임 세기 0~1, hits는 벽 충돌 횟수 |

- 센서값이 5초 넘게 안 오면 Unity가 자동 데모(판이 천천히 앞뒤로 기움)로 돌아간다
- 받는 쪽은 `event.source`가 이 iframe인지 확인한다

## Unity 쪽 다시 빌드하기

`sensor-cube-nemo` 프로젝트에서 메뉴 실습 → 웹 빌드 (WebGL). 결과(`index.html`, `Build/`)를 `public/nemo-web/`에 덮어쓴다. Gzip + Decompression Fallback 설정이라 GitHub Pages에서 그대로 열린다.
