# Story

구조를 드러내는 조명이라는 이야기 + 테마에 따라 바뀌는 사진.

- 웹 2열(글 0.8 : 사진 1.2), 모바일 1열
- 글: 제목 `t-h2` + 본문 `t-body` `--ink-muted`. 값은 `STORY` (product.ts)
- 사진 카드 `--radius-card`, 비율 4/3, cover
  - 라이트: `photo-touch.avif` (흰 배경에서 손으로 램프를 누르는 낮 컷)
  - 다크: `photo-night.avif` (어두운 방에서 켜진 밤 컷)
  - 두 장을 겹쳐 두고 opacity로 600ms 교차
