# TiltDemo

NEMO LIGHT 기울판 시뮬레이션. Unity로 만든 기울판 씬을 WebGL로 빌드해 `public/nemo-web/`에 두고 iframe으로 띄운다. 판이 기울면 네모 큐브가 미끄러져 벽에 부딪히고, 부딪힌 세기만큼 조명이 번쩍인다.

- 위치: 라이브 패널 아래, 전체 폭. `<section id="simulation" aria-label="기울판 시뮬레이션">`
- 제목 "기울이면, 부딪히고, 밝아진다" `t-h2` + 설명
- 무대 카드 `.stage-card`: `--stage` 바탕, `--radius-card`. 안에 iframe(비율 모바일 `--demo-ratio` 4:3, 웹 `--demo-ratio-wide` 16:9)과 아래 상태 바
- Unity 카메라 배경이 #000000이라 무대와 이어진다
- 상태 바: 왼쪽 [점 + 상태 글자 `t-label`], 오른쪽 숫자 2개 `t-num-sm` + `t-caption` 라벨 ("벽 충돌", "번쩍임")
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

## 테마 전환

- 새 충돌(이전보다 hits가 커진 순간)마다 `onHit(hits)`를 부른다. App이 라이트, 다크를 뒤집는다 (Guidelines.md "핵심 아이디어")

## Unity 쪽 다시 빌드하기

`sensor-cube-nemo` 프로젝트에서 메뉴 실습 → 웹 빌드 (WebGL). 결과(`index.html`, `Build/`)를 `public/nemo-web/`에 덮어쓴다. Gzip + Decompression Fallback 설정이라 GitHub Pages에서 그대로 열린다.
