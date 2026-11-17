# PowerToggle

LED 전원 스위치. 라이브 패널 컨트롤의 둘째 행 (첫 행과 12 간격).

- 행 모양은 ConnectionControl과 같다. 왼쪽 [이름 "LED 전원" + "켜짐" / "꺼짐" `t-caption` `--stage-muted`], 오른쪽 스위치
- 스위치 `<button role="switch" aria-checked aria-label="LED 전원">`
  - 알약 트랙 52×30. OFF `--stage-toggle-off`, ON `--glow` (전원은 빛이라 앰버)
  - 원형 손잡이 22. OFF `--stage-ink`, ON `--stage`. ON이면 오른쪽 22px, 150ms
- 누르면 바로 반영 → `setLedPower(on)` → 실패하면 되돌리고 "전원 변경 실패, 다시 시도" `--danger`
