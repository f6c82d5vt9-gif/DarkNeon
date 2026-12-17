// MORAE · Hourlight Wi-Fi 연결 테스트 스케치
// 센서 없이 Wi-Fi 경로만 확인할 때 쓰세요.
// 시리얼 모니터(115200, 줄 끝: Newline)에서 f / s / t 를 보내면 flip / shake / time_up 이 앱으로 가요.
// 실제 조명 스케치에는 morae_wifi.h 맨 위 설명대로 세 줄만 붙이면 돼요.

#include "morae_wifi.h"

void setup() {
  Serial.begin(115200);
  delay(300);
  moraeWifiBegin();
  Serial.println("wifi: test sketch. send f / s / t");
}

void loop() {
  if (Serial.available()) {
    String in = Serial.readStringUntil('\n');
    in.trim();
    if (in == "f") moraeSend("flip");
    else if (in == "s") moraeSend("shake");
    else if (in == "t") moraeSend("time_up");
  }
  delay(10);
}
