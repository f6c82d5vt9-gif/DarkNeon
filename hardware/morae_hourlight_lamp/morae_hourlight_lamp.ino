// MORAE · Hourlight 조명 펌웨어 + Wi-Fi (파일 하나)
// 뒤집기(flip) / 흔들기(shake) / 시간 끝(time_up)을 USB와 Wi-Fi 둘 다로 보내요.
// 조명 동작은 12/15 Codex에서 만든 HourlightOneSide와 같아요.
// 바뀐 점: Wi-Fi 전송 추가, 라운드 중에 뒤집어도 flip을 보내서 바로 끝나게 함.

// ESP32 USB 위, a1=5V(미사용), a6=GND, a11=25, a12=33, a13=32, a19=3V3
// MORAE Hourlight | 일반 ESP32-WROOM-32 DevKit
// 센서 MPU6050: SDA = GPIO32, SCL = GPIO33 / 조명 LED: GPIO25
#include <Wire.h>

/* ===================== Wi-Fi 코드 (morae_wifi.h 내용) ===================== */
// MORAE · Hourlight Wi-Fi 연결 (ESP32)
// 조명 신호(flip / shake / time_up)를 USB와 Wi-Fi 둘 다로 보내요.
// Wi-Fi 신호는 Supabase를 거쳐 앱으로 가서 아이패드·아이폰에서도 동작해요.
//
// 쓰는 법 (지금 쓰는 스케치에 붙이기)
//   1) 이 파일을 스케치 폴더에 넣고 맨 위에  #include "morae_wifi.h"
//   2) setup() 안, Serial.begin(115200); 다음 줄에  moraeWifiBegin();
//   3) Serial.println("flip");     → moraeSend("flip");
//      Serial.println("shake");    → moraeSend("shake");
//      Serial.println("time_up");  → moraeSend("time_up");
//   4) 아래 네 값을 채우고 업로드
//   (선택) 앱 밝기 슬라이더를 쓰려면 setup()에  moraeOnBrightness(setLampBrightness);
//          그리고 void setLampBrightness(int v) { ... 0~100을 LED 밝기로 ... } 를 직접 만드세요
//
// 전송은 별도 작업(코어 0)에서 해서 센서를 읽는 loop()를 멈추지 않아요.
// 진단 메시지는 "wifi:"로 시작해요. 앱은 이 줄을 무시해요.

#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <HTTPClient.h>

// ===== 여기만 채우세요 =====
#define WIFI_SSID      ""        // 와이파이 이름 (2.4GHz만 됨)
#define WIFI_PASS      ""        // 와이파이 비밀번호
#define SUPABASE_URL   "https://jvfscllujaoauoaxzavw.supabase.co"
#define SUPABASE_ANON  "sb_publishable_hWKvjtN7KzJBE60meLa-_Q_q3hQBQiL"   // 공개용 Publishable 키. secret 키는 절대 넣지 마세요
#define LAMP_ID        "nemo01"  // 앱의 lampId와 같아야 해요
// ==========================

#define MORAE_MAX_AGE_MS  3000   // 와이파이가 늦게 붙어 3초 넘게 밀린 신호는 버림 (늦은 flip 방지)
#define MORAE_POLL_MS     1500   // 앱 밝기 명령 확인 간격

struct MoraeEv { uint8_t type; uint32_t at; };
static QueueHandle_t moraeQ = nullptr;
static const char* MORAE_NAMES[] = { "", "flip", "shake", "time_up" };

// 한 줄을 한 번에 써서, loop()의 신호 줄과 섞이지 않게 함 (앱이 USB 줄을 정확히 읽도록)
static void moraeLog(const String& s) { Serial.print(s + "\r\n"); }

// 앱 밝기 명령(0~100)을 받을 함수. setup()에서 moraeOnBrightness(내함수); 로 등록하세요.
// 등록하지 않으면 시리얼에 값만 찍어요. 이 함수는 Wi-Fi 작업(코어 0)에서 불려요.
typedef void (*MoraeBrightFn)(int);
static MoraeBrightFn moraeBrightFn = nullptr;
inline void moraeOnBrightness(void (*f)(int)) { moraeBrightFn = f; }   // .ino 자동 선언과 충돌하지 않게 typedef 대신 직접 씀

static void moraeHeaders(HTTPClient& http) {
  http.addHeader("apikey", SUPABASE_ANON);       // sb_publishable_ 키는 apikey 헤더에만 넣음
}

static bool moraeWaitWifi(uint32_t ms) {
  uint32_t t0 = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - t0 < ms) vTaskDelay(pdMS_TO_TICKS(100));
  return WiFi.status() == WL_CONNECTED;
}

static void moraePost(WiFiClientSecure& client, HTTPClient& http, uint8_t type) {
  String body = String("{\"lamp_id\":\"") + LAMP_ID + "\",\"type\":\"" + MORAE_NAMES[type] + "\"}";
  http.begin(client, String(SUPABASE_URL) + "/rest/v1/lamp_events");
  moraeHeaders(http);
  http.addHeader("Content-Type", "application/json");
  http.addHeader("Prefer", "return=minimal");
  int code = http.POST(body);
  http.end();
  moraeLog(String("wifi: sent ") + MORAE_NAMES[type] + " (" + code + ")");   // 201이면 성공
}

static long moraeLastCmd = -1;   // 마지막으로 처리한 밝기 명령 id
static void moraePoll(WiFiClientSecure& client, HTTPClient& http) {
  String url = String(SUPABASE_URL) + "/rest/v1/commands?select=id,value&type=eq.brightness&lamp_id=eq." + LAMP_ID + "&order=id.desc&limit=1";
  http.begin(client, url);
  moraeHeaders(http);
  int code = http.GET();
  String res = code == 200 ? http.getString() : "";
  http.end();
  int i = res.indexOf("\"id\":");
  if (i < 0) return;
  long id = res.substring(i + 5).toInt();
  if (id == moraeLastCmd) return;
  moraeLastCmd = id;
  int v = res.lastIndexOf("\"value\":");          // {"mode":"focus","value":70} 안쪽 value
  if (v < 0) return;
  int value = res.substring(v + 8).toInt();
  value = constrain(value, 0, 100);                 // 켜질 때도 마지막 밝기를 적용
  if (moraeBrightFn) moraeBrightFn(value); else moraeLog(String("wifi: brightness ") + value);
}

static void moraeTask(void*) {
  WiFiClientSecure client;
  client.setInsecure();          // 수업용 간단 설정: 인증서 확인 생략
  HTTPClient http;
  http.setReuse(true);           // 연결을 유지해서 두 번째 신호부터 빨라짐
  http.setTimeout(4000);
  bool was = false;
  uint32_t lastPoll = 0, lastWhy = 0, lastScan = 0;
  for (;;) {
    bool on = WiFi.status() == WL_CONNECTED;
    if (!on && millis() > 12000 && (lastScan == 0 || millis() - lastScan >= 30000)) {   // 12초 넘게 안 붙으면 주변 와이파이 목록을 보여줌
      lastScan = millis();
      WiFi.disconnect();
      int n = WiFi.scanNetworks();
      moraeLog(String("wifi: nearby networks (") + n + "). ESP32 sees only 2.4GHz:");
      bool found = false;
      for (int k = 0; k < n; k++) {
        String name = WiFi.SSID(k);
        if (name == WIFI_SSID) found = true;
        moraeLog(String("wifi:   [") + name + "]  signal " + WiFi.RSSI(k) + "  ch " + WiFi.channel(k));
      }
      WiFi.scanDelete();
      moraeLog(found ? String("wifi: found [") + WIFI_SSID + "]. if it still fails, the password is wrong"
                     : String("wifi: [") + WIFI_SSID + "] is not in the list. check the exact name or 2.4GHz / Maximize Compatibility");
      WiFi.begin(WIFI_SSID, WIFI_PASS);
    }
    if (!on && millis() - lastWhy >= 5000) {                 // 연결 안 될 때 5초마다 이유를 알려줌
      lastWhy = millis();
      wl_status_t st = WiFi.status();
      if (st == WL_NO_SSID_AVAIL) moraeLog(String("wifi: can't find \"") + WIFI_SSID + "\". check the name, hotspot on, 2.4GHz / Maximize Compatibility");
      else if (st == WL_CONNECT_FAILED) moraeLog("wifi: connection refused. check the password");
      else moraeLog(String("wifi: still connecting to \"") + WIFI_SSID + "\" (status " + (int)st + ")");
    }
    if (on != was) {
      was = on;
      if (on) moraeLog(String("wifi: online ") + WiFi.localIP().toString()); else moraeLog("wifi: offline, retrying");
    }
    MoraeEv ev;
    if (xQueueReceive(moraeQ, &ev, pdMS_TO_TICKS(200)) == pdTRUE) {
      if (moraeWaitWifi(MORAE_MAX_AGE_MS) && millis() - ev.at <= MORAE_MAX_AGE_MS) moraePost(client, http, ev.type);
      else moraeLog(String("wifi: skipped late ") + MORAE_NAMES[ev.type]);
    }
    if (on && millis() - lastPoll >= MORAE_POLL_MS) { lastPoll = millis(); moraePoll(client, http); }
  }
}

inline void moraeWifiBegin() {
  if (!strlen(WIFI_SSID)) moraeLog("wifi: WIFI_SSID is empty. fill it in morae_wifi.h and upload again");
  else moraeLog(String("wifi: connecting to \"") + WIFI_SSID + "\"");
  WiFi.mode(WIFI_STA);
  WiFi.setAutoReconnect(true);
  WiFi.begin(WIFI_SSID, WIFI_PASS);
  moraeQ = xQueueCreate(8, sizeof(MoraeEv));
  xTaskCreatePinnedToCore(moraeTask, "morae_wifi", 12288, nullptr, 1, nullptr, 0);
}

// USB(앱의 "USB 연결")로도 그대로 보내고, Wi-Fi로도 보냄
inline void moraeSend(const char* t) {
  Serial.print(String(t) + "\r\n");
  uint8_t type = !strcmp(t, "flip") ? 1 : !strcmp(t, "shake") ? 2 : !strcmp(t, "time_up") ? 3 : 0;
  if (!type || !moraeQ) return;
  MoraeEv ev = { type, (uint32_t)millis() };
  xQueueSend(moraeQ, &ev, 0);
}


/* ===================== 조명 펌웨어 ===================== */
const int lamp=25;
const unsigned long roundMs=30000UL; // 실제 5분은 300000UL
byte addr=0;
bool running=false, waiting=false, flashing=false;
int face=0, candidate=0, hits=0;
bool ready=true;
unsigned long since, startAt, firstHit, lastHit, flashAt;

bool regWrite(byte r,byte v){
  Wire.beginTransmission(addr); Wire.write(r); Wire.write(v);
  return Wire.endTransmission()==0;
}
bool readBytes(byte r,byte n){
  Wire.beginTransmission(addr); Wire.write(r);
  if(Wire.endTransmission(false)!=0) return false;
  return Wire.requestFrom(addr,n)==n;
}
bool mpuInit(){                    // 센서 찾고 설정. 실패하면 false
  for(addr=0x68;addr<=0x69;addr++){
    if(readBytes(0x75,1) && Wire.read()==0x68) break;
  }
  return addr<=0x69 && regWrite(0x6B,1) && regWrite(0x1C,8) && regWrite(0x1A,3);
}
float axis(){
  uint16_t hi=Wire.read();
  return (int16_t)((hi<<8)|Wire.read())/8192.0f;
}
void setup(){
  pinMode(lamp,OUTPUT); digitalWrite(lamp,LOW);
  Serial.begin(115200);
  moraeWifiBegin();                 // Wi-Fi 연결 시작 (아이패드·아이폰용)
  Wire.begin(32,33,100000); // SDA = 32, SCL = 33
  delay(200);
  while(!mpuInit()){                // 센서가 안 잡히면 멈추지 않고 0.5초마다 다시 찾음
    Serial.println(F("MPU6050 ERROR - check SDA 32 / SCL 33 / 3V3 / GND"));
    delay(500);
  }
  delay(150); Serial.println(F("Place flat"));
}
void stepMotion(unsigned long t,float x,float y,float z){
  if(running && t-startAt>=roundMs){
    running=false; waiting=true; hits=0;
    moraeSend("time_up");
  }
  if(flashing && t-flashAt>=600) flashing=false;
  float g2=x*x+y*y+z*z;
  if(waiting && !flashing){
    if(t-firstHit>1000) hits=0;
    if(g2<1.44f) ready=true;
    if(ready && g2>2.56f && t-lastHit>=100){
      ready=false; lastHit=t;
      if(hits==0) firstHit=t;
      if(++hits>=3){
        moraeSend("shake"); flashing=true; flashAt=t; hits=0;
      }
    }
  }
  int pose=(g2>0.64f && g2<1.44f)?(z>0.8f?1:(z< -0.8f?-1:0)):0;
  if(pose!=candidate){candidate=pose; since=t;}
  if(pose && t-since>=400 && pose!=face){
    if(!face) Serial.println(F("ready"));
    else if(!flashing){
      if(running){                    // 시간이 남아 있어도 뒤집으면 바로 라운드 끝 (앱에서 단어가 떨어짐)
        moraeSend("flip"); running=false; waiting=true; hits=0;
      } else {
        moraeSend("flip"); running=true; waiting=false; startAt=t;
      }
    }
    face=pose;
  }
  int level=running?255-(int)(220UL*(t-startAt)/roundMs):0;
  if(flashing) level=((t-flashAt)/100%2==0)?255:0;
  analogWrite(lamp,level);
}
void loop(){
  if(!readBytes(0x3B,6)){            // 센서가 잠깐 끊기면 멈추지 않고 다시 연결
    analogWrite(lamp,0);
    Serial.println(F("sensor: lost, reconnecting"));
    Wire.end(); delay(50); Wire.begin(32,33,100000); delay(50);
    if(mpuInit()){ Serial.println(F("sensor: back")); candidate=face; since=millis(); }
    delay(300);
    return;
  }
  float x=axis(); float y=axis(); float z=axis();
  stepMotion(millis(),x,y,z);
  delay(15);
}
