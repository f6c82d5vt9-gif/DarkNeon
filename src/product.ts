export const PRODUCT = {
  name: "NEMO LIGHT",
  concept: "기울이면 밝아지는 네모난 조명",
  description:
    "알루미늄 프로파일 프레임에 아크릴 패널을 끼운 사각 조명입니다. 기울기 센서가 기울어진 정도를 읽어 LED 밝기를 바꿉니다. 이 화면에서 지금 밝기를 보고 전원을 켜고 끌 수 있습니다.",
}

// 중간발표(2026.10.20) 제품 스펙
export const SPECS = [
  { value: "350", unit: "mm", label: "높이, 폭 130 깊이 120" },
  { value: "20×20", unit: "", label: "알루미늄 프로파일, 5홈" },
  { value: "2", unit: "T", label: "아크릴 확산판" },
  { value: "12", unit: "개", label: "프로파일 부재로 짠 프레임" },
]

export const STORY = {
  title: "구조를 숨기지 않는 조명",
  text: "20×20 알루미늄 프로파일로 사각 프레임을 만들고, 그 사이를 반투명 아크릴로 채웠습니다. 볼트 머리와 엔드캡이 그대로 드러나서 프레임이 곧 외형이 됩니다.",
}

export const PROCESS = [
  {
    title: "3D 모델링",
    text: "Rhino로 전체 형태를 모델링했습니다. 프레임 외곽은 130 × 120 × 350mm입니다.",
    image: "process-model.avif",
  },
  {
    title: "배선",
    text: "기울기 센서를 보드에 연결해, 램프가 기울어진 정도를 읽습니다.",
    image: "process-wiring.avif",
  },
  {
    title: "조립",
    text: "이너 브래킷으로 프레임을 조립하고, 아크릴과 하부 패널은 M3, M4 볼트와 T너트로 고정했습니다.",
    image: "process-assembly.avif",
  },
]

export const DEVICE_ID = "lamp-01"
export const SENSOR_MIN = 0
export const SENSOR_MAX = 4095 // ESP32 ADC 12bit. 업로드하는 값의 범위가 다르면 여기만 바꾼다
export const MAX_POINTS = 60

// 벽 충돌로 테마가 바뀌는 최소 간격(ms). 1초에 3번 넘게 번쩍이지 않게 한다
export const THEME_MIN_INTERVAL = 800
