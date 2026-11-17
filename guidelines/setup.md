# Setup

## 스택
- React + TypeScript (Vite). UI 라이브러리 컴포넌트는 쓰지 않고 이 문서의 컴포넌트 규칙대로 직접 만든다. 스타일은 `styles/globals.css`의 CSS 변수와 클래스.
- `@supabase/supabase-js` v2. 차트는 라이브러리 없이 SVG로 그린다.

## 파일 구조
```
src/
  product.ts        // PRODUCT, SPECS, STORY, PROCESS + DEVICE_ID + SENSOR_MIN/MAX + THEME_MIN_INTERVAL
  lib/supabase.ts   // createClient
  lib/device.ts     // connectSensor, disconnectSensor, setLedPower, loadPower
  components/       // SiteNav, Hero, SpecRow, LampLive, ConnectionControl, PowerToggle,
                    // SensorChart, TiltDemo, Story, ProcessCards
  App.tsx           // AppShell + state (테마 포함)
styles/globals.css  // 디자인 토큰과 모든 스타일
public/images/nemo/ // 제품 이미지 (AVIF)
public/nemo-web/    // Unity 기울판 WebGL 빌드
```

## product.ts
```ts
export const PRODUCT = {
  name: 'NEMO LIGHT',
  concept: '기울이면 밝아지는 네모난 조명',
  description: '알루미늄 프로파일 프레임에 아크릴 패널을 끼운 사각 조명입니다. 기울기 센서가 기울어진 정도를 읽어 LED 밝기를 바꿉니다. 이 화면에서 지금 밝기를 보고 전원을 켜고 끌 수 있습니다.',
};
export const DEVICE_ID = 'lamp-01';
export const SENSOR_MIN = 0;
export const SENSOR_MAX = 4095; // ESP32 ADC 12bit. 업로드하는 값의 범위가 다르면 여기만 바꾼다
export const MAX_POINTS = 60;
```

## Supabase
URL과 anon 키는 `lib/supabase.ts` 상단 상수로 둔다 (수업용). 학생이 자기 프로젝트 값으로 교체.

```ts
import { createClient } from '@supabase/supabase-js';
export const SUPABASE_URL = 'https://<project>.supabase.co';
export const SUPABASE_ANON_KEY = '<anon key>';
export const db = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
```

### 테이블 (변경 금지 — ESP32 코드와 공유)
```sql
create table sensor_readings (
  id bigint generated always as identity primary key,
  device_id text not null,
  value int not null,
  created_at timestamptz not null default now()
);
create table device_state (
  device_id text primary key,
  led_on boolean not null default false,
  updated_at timestamptz not null default now()
);
alter publication supabase_realtime add table sensor_readings;
```

### lib/device.ts — 이 시그니처를 유지
```ts
type Reading = { value: number; created_at: string };
type Status = 'disconnected' | 'connecting' | 'connected' | 'error';

// 최근 MAX_POINTS개 select(오래된 순으로 정렬해 반환) → onInit
// 그 뒤 sensor_readings INSERT (filter: device_id=eq.DEVICE_ID) 구독 → onReading
// 구독 상태 SUBSCRIBED → 'connected', CHANNEL_ERROR/TIMED_OUT → 'error'
connectSensor(opts: {
  onInit: (rows: Reading[]) => void;
  onReading: (row: Reading) => void;
  onStatus: (s: Status) => void;
}): Promise<void>;

disconnectSensor(): Promise<void>;          // db.removeChannel
setLedPower(on: boolean): Promise<boolean>; // device_state.led_on update, 성공 여부 반환
loadPower(): Promise<boolean>;              // 앱 시작 시 device_state.led_on 읽기
```

### Supabase를 아직 연결하지 않았을 때
URL이 `<project>`를 포함하면 **데모 모드**: 0.5초마다 가상 센서값(사인파)을 만들어 같은 콜백으로 흘려보낸다. 라이브 패널 설명 아래에 `t-caption` `--ink-muted`로 "지금은 데모 데이터로 표시 중입니다" 한 줄 표시.
