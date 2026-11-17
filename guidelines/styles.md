# styles

스타일 원본은 `styles/globals.css` 하나다. 이 문서에 따로 복사하지 않는다 (두 곳에 두면 어긋난다).

파일 순서: 폰트 → 토큰(`:root`, `[data-theme="dark"]`) → 기본 → 타입 → 내비 → 페이지, 버튼 → 히어로 → 스펙 → 라이브 패널(램프, 컨트롤, 차트) → 시뮬레이션 → 이야기 → 과정 카드 → 푸터 → 768px 이상 → reduced-motion.

파일 위치:
- 폰트 `public/fonts/`: Pretendard-Regular, Medium, SemiBold (.woff2, Git LFS)
- 제품 이미지 `public/images/nemo/` (AVIF): `nemo-34`(3/4 렌더, 투명 배경), `nemo-front`(정면 렌더, 투명 배경), `photo-touch`(낮 컷), `photo-night`(밤 컷), `process-model`, `process-wiring`, `process-assembly`
- Unity 시뮬레이션 `public/nemo-web/` (WebGL 빌드)
