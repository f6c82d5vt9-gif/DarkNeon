import type { Theme } from "../App"
import { PRODUCT } from "../product"

type SiteNavProps = {
  theme: Theme
  hits: number
  autoTheme: boolean
  onToggleTheme: () => void
  onToggleAuto: () => void
}

const LINKS = [
  { href: "#product", label: "제품" },
  { href: "#live", label: "라이브" },
  { href: "#simulation", label: "시뮬레이션" },
  { href: "#build", label: "제작" },
  { href: "#/app", label: "조작 앱" },
]

export function SiteNav({
  theme,
  hits,
  autoTheme,
  onToggleTheme,
  onToggleAuto,
}: SiteNavProps) {
  return (
    <header className="site-nav">
      <a className="nav-wordmark t-label" href="#top">
        {PRODUCT.name}
      </a>
      <nav className="nav-links" aria-label="페이지 이동">
        {LINKS.map((link) => (
          <a key={link.href} className="nav-link t-label" href={link.href}>
            {link.label}
          </a>
        ))}
      </nav>
      <div className="nav-theme">
        <button
          type="button"
          className="theme-pill t-label"
          onClick={onToggleTheme}
          aria-label={`지금 ${theme === "light" ? "라이트" : "다크"} 모드, 눌러서 바꾸기`}
        >
          <span className="theme-dot" aria-hidden="true" />
          {theme === "light" ? "라이트" : "다크"}
          <span className="theme-hits">충돌 {hits.toLocaleString("ko-KR")}</span>
        </button>
        <button
          type="button"
          className="auto-pill t-caption"
          role="switch"
          aria-checked={autoTheme}
          onClick={onToggleAuto}
        >
          자동 전환 {autoTheme ? "켬" : "끔"}
        </button>
      </div>
    </header>
  )
}
