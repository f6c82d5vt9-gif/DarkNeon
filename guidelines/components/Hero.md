# Hero

첫 화면. 레퍼런스의 제품 렌더 히어로(헤드폰, 로봇 랜딩)를 따른다.

- 왼쪽 글: 컨셉 한 줄 `t-label` `--ink-muted` → 제품 이름 `t-hero` → 설명 `t-body` `--ink-muted` (최대 폭 560) → 버튼 2개
  - "라이브 보기" `btn-primary` (`--accent` 면, `--on-accent` 글자) → `#live`
  - "기울여 보기" `btn-secondary` (`--surface` 면) → `#simulation`
- 오른쪽: `nemo-34.avif` (3/4 렌더, 투명 배경). 높이 min(70vh, 640px). 뒤에 `--hero-halo` 원형 그라데이션. 다크에서는 따뜻한 빛으로 바뀐다
- 모바일: 글 아래 렌더
- 글은 `PRODUCT`에서 읽는다
