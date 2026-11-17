import { PRODUCT } from "../product"

export function Hero() {
  const base = import.meta.env.BASE_URL
  return (
    <section className="hero" id="top" aria-label="제품 소개">
      <div className="hero-copy">
        <p className="hero-concept t-label">{PRODUCT.concept}</p>
        <h1 className="hero-title t-hero">{PRODUCT.name}</h1>
        <p className="hero-description t-body">{PRODUCT.description}</p>
        <div className="hero-actions">
          <a className="btn btn-primary t-label" href="#live">
            라이브 보기
          </a>
          <a className="btn btn-secondary t-label" href="#simulation">
            기울여 보기
          </a>
        </div>
      </div>
      <div className="hero-visual">
        <img
          className="hero-image"
          src={`${base}images/nemo/nemo-34.avif`}
          alt="NEMO LIGHT, 알루미늄 프로파일 프레임과 반투명 아크릴 패널의 사각 조명"
          width={677}
          height={1400}
        />
      </div>
    </section>
  )
}
