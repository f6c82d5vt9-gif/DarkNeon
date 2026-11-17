# ConnectionControl

센서(Supabase realtime) 연결, 끊기. 라이브 패널 컨트롤의 첫 행.

- 행: `--stage-control` 면, `--radius-media`, 최소 높이 72. 왼쪽 [이름 "센서" `t-label` + 상태], 오른쪽 버튼
- 상태 4개 (`t-label`, `role="status"`, 앞에 8px 점):
  - disconnected "연결 안 됨" (`--stage-muted`)
  - connecting "연결 중…" (`--stage-muted`, 점 `--glow`)
  - connected "연결됨" (`--status-on`)
  - error "연결 실패, 다시 시도" (`--danger`)
- 버튼 알약 (`--radius-pill`, 높이 44):
  - 연결 전 "센서 연결": `--accent` 면, `--on-accent` 글자
  - 연결 후 "연결 끊기": `--stage-ink` 면, `--stage` 글자
  - connecting 중 비활성
