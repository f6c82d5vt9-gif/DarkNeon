import type { Theme } from "../App"
import { STORY } from "../product"

// 라이트 모드에는 낮 컷, 다크 모드에는 밤 컷
export function Story({ theme }: { theme: Theme }) {
  const base = import.meta.env.BASE_URL
  return (
    <section className="story" aria-label="제품 이야기">
      <div className="story-copy">
        <h2 className="t-h2">{STORY.title}</h2>
        <p className="story-text t-body">{STORY.text}</p>
      </div>
      <div className="story-photos" data-theme-shot={theme}>
        <img
          className="story-photo story-photo--day"
          src={`${base}images/nemo/photo-touch.avif`}
          alt="흰 배경에서 손으로 NEMO LIGHT 윗면을 누르는 모습"
          loading="lazy"
        />
        <img
          className="story-photo story-photo--night"
          src={`${base}images/nemo/photo-night.avif`}
          alt="어두운 방 소파 옆 협탁 위에서 따뜻하게 켜진 NEMO LIGHT"
          loading="lazy"
        />
      </div>
    </section>
  )
}
