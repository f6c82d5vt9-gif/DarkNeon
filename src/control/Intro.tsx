import { useEffect, type ReactNode } from "react"
import { loadFonts } from "./fonts"
import "./intro.css"

const BASE = import.meta.env.BASE_URL
const APP_URL = "https://f6c82d5vt9-gif.github.io/DarkNeon/"
const REPO_URL = "https://github.com/f6c82d5vt9-gif/DarkNeon"

const KEYWORDS = [
  {
    n: "01",
    title: "Peripheral Light",
    text: "You notice a change in light even while reading. No need to check a clock.",
    image: "Detail render — opal acrylic panel",
    lamp: "2T opal acrylic spreads the LED into one soft panel.",
    app: "The screen edge glows when time is up.",
  },
  {
    n: "02",
    title: "Tilt to Switch",
    text: "Posture is the signal. Stand it up to focus, lay it down to rest.",
    image: "Detail render — upright and lying poses",
    lamp: "An MPU6050 tilt sensor reads the lamp’s angle.",
    app: "Live tilt status against a focus/break threshold.",
  },
  {
    n: "03",
    title: "Silent Time",
    text: "Time ends without a sound. The lamp breathes slowly instead.",
    image: "Detail render — breathing light at time’s up",
    lamp: "Breathes once every 2 s, under the WCAG 3-flash limit.",
    app: "A noticed-in record shows how fast you caught the signal.",
  },
]

const STEPS = [
  { n: "01", title: "Stand up", tag: "Focus 25 min", text: "A bright working light turns on and the focus timer starts.", pose: "up" },
  { n: "02", title: "Lay down", tag: "Break 5 min", text: "The light softens and the break timer starts.", pose: "down" },
  { n: "03", title: "Time’s up", tag: "Slow breathing light", text: "The lamp brightens and dims every 2 s. No sound, no phone.", pose: "breathe" },
] as const

const WHY = [
  { v: "430K", t: "people registered with hearing impairment in Korea (2023)" },
  { v: "Light & text", t: "the alert type preferred by Deaf respondents in a survey of 355 people (2018)" },
  { v: "0", t: "sounds needed to know your focus time is over" },
]

const FEATURES = [
  { from: "Feature 01 · from Peripheral Light", title: "Edge-glow alert", text: "When time is up, the screen edge glows in the lamp’s color." },
  { from: "Feature 02 · from Tilt to Switch", title: "Live tilt status", text: "Sensor value vs. threshold: above is focus, below is break." },
  { from: "Feature 03 · from Silent Time", title: "Noticed-in record", text: "How long it took to notice the signal, every session." },
]

const SCREENS = [
  { src: "app-timer.webp", alt: "Timer screen: 25 min left, now in focus" },
  { src: "app-alert.webp", alt: "Time’s up screen with the screen edge glowing" },
  { src: "app-records.webp", alt: "Records screen with pomodoros, focus minutes and noticed-in time" },
  { src: "app-setup.webp", alt: "Setup screen with the tick dial set to 25 minutes" },
]

const SPECS = [
  ["Size", "130 × 120 × 350 mm"],
  ["Frame", "20 × 20 aluminum profile, 12 parts"],
  ["Panels", "2T opal acrylic"],
  ["Fastening", "Inner brackets, M3/M4 bolts, T-nuts"],
  ["Board", "ESP32"],
  ["Sensor", "MPU6050 (tilt angle)"],
  ["Connection", "Wi-Fi → Supabase"],
  ["App", "GitHub Pages (web)"],
]

function Placeholder({ label, dark, className = "" }: { label: string; dark?: boolean; className?: string }) {
  return (
    <div className={`i-ph ${dark ? "i-ph--dark" : ""} ${className}`} role="img" aria-label={`Image placeholder: ${label}`}>
      <span>{label}</span>
    </div>
  )
}

function Pill({ href, children, variant = "light" }: { href: string; children: ReactNode; variant?: "light" | "ghost" | "dark" | "paper" }) {
  return (
    <a className={`i-pill i-pill--${variant}`} href={href}>
      {children}
    </a>
  )
}

export default function Intro() {
  useEffect(() => {
    document.title = "NEMO LIGHT — Light tells the time, not sound."
    loadFonts()
  }, [])

  return (
    <div className="i-root" id="top">
      {/* ---------- HERO ---------- */}
      <section className="i-band i-band--dark i-hero" aria-label="NEMO LIGHT">
        <div className="i-glow" aria-hidden="true" />
        <nav className="i-nav" aria-label="Page">
          <a className="i-logo" href="#top">NEMO LIGHT</a>
          <div className="i-links">
            <a href="#concept">Concept</a>
            <a href="#how">How it works</a>
            <a href="#app">App</a>
            <a href="#system">Design system</a>
            <a href="#specs">Specs</a>
          </div>
          <Pill href="#/app">Open the app</Pill>
        </nav>

        <div className="i-hero-body">
          <div className="i-hero-copy">
            <p className="i-eyebrow">POMODORO LAMP FOR SILENT FOCUS</p>
            <h1 className="i-h1">
              Light tells
              <br />
              the time,
              <br />
              not sound.
            </h1>
            <p className="i-lead">
              NEMO LIGHT is a desk lamp that runs a pomodoro timer with light. Stand it up to focus, lay it down to
              rest. Made for Deaf and hard-of-hearing students, and anyone who can’t use a sound alarm.
            </p>
            <div className="i-row">
              <Pill href="#/app">Open the app</Pill>
              <Pill href={REPO_URL} variant="ghost">GitHub</Pill>
            </div>
          </div>
          <Placeholder label="Main render — NEMO LIGHT, lamp on" dark className="i-hero-img" />
        </div>

        <ul className="i-stats">
          <li><span className="i-num">25</span> min focus</li>
          <li><span className="i-num">5</span> min break</li>
          <li><span className="i-num">2s</span> breathing alert</li>
        </ul>
      </section>

      {/* ---------- CONCEPT ---------- */}
      <section className="i-band" id="concept">
        <Head eyebrow="CONCEPT" title="Three keywords shape both the lamp and the app." lead="Each keyword becomes one hardware element and one app feature." />
        <div className="i-grid">
          {KEYWORDS.map((k) => (
            <article key={k.n} className="i-card">
              <p className="i-kw-num i-num">{k.n}</p>
              <h3 className="i-h3">{k.title}</h3>
              <p className="i-text">{k.text}</p>
              <Placeholder label={k.image} />
              <hr className="i-hr" />
              <dl className="i-map">
                <dt>Lamp</dt>
                <dd>{k.lamp}</dd>
                <dt>App</dt>
                <dd>{k.app}</dd>
              </dl>
            </article>
          ))}
        </div>
      </section>

      {/* ---------- HOW ---------- */}
      <section className="i-band i-band--dark" id="how">
        <Head dark eyebrow="HOW IT WORKS" title="Flip it like an hourglass." lead="No buttons. The lamp’s posture starts and switches the timer." />
        <div className="i-grid">
          {STEPS.map((s) => (
            <article key={s.n} className="i-step">
              <div className="i-pose" data-pose={s.pose} aria-hidden="true">
                <span className="i-pose-lamp" />
              </div>
              <p className="i-step-title">
                <span className="i-num i-step-n">{s.n}</span>
                {s.title}
              </p>
              <p className="i-step-tag">{s.tag}</p>
              <p className="i-text i-text--dark">{s.text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* ---------- WHY ---------- */}
      <section className="i-band" id="why">
        <Head
          eyebrow="WHY"
          title="Sound alarms don’t reach everyone."
          lead="Timers mostly end with a sound. Phone vibration only works if the phone stays on your body, and pop-ups are missed while reading."
        />
        <div className="i-grid">
          {WHY.map((w) => (
            <article key={w.v} className="i-card i-card--tight">
              <p className="i-big i-num">{w.v}</p>
              <p className="i-text">{w.t}</p>
            </article>
          ))}
        </div>
        <p className="i-source">
          Sources: Ministry of Health and Welfare, Registered Disability Statistics 2023 (2024) · Journal of
          Rehabilitation Welfare 22(3), 2018
        </p>
      </section>

      {/* ---------- APP ---------- */}
      <section className="i-band" id="app">
        <Head eyebrow="THE APP" title="The app follows the lamp in real time." lead="Open it with the QR code. Tilt the lamp and the screen changes within a second." />
        <div className="i-screens" tabIndex={0} aria-label="App screens">
          {SCREENS.map((s) => (
            <img key={s.src} src={`${BASE}images/app/${s.src}`} alt={s.alt} />
          ))}
        </div>
        <div className="i-grid">
          {FEATURES.map((f) => (
            <article key={f.title} className="i-card i-card--tight">
              <p className="i-from">{f.from}</p>
              <h3 className="i-h3">{f.title}</h3>
              <p className="i-text">{f.text}</p>
            </article>
          ))}
        </div>
        <div className="i-row i-row--center">
          <Pill href="#/app" variant="dark">Try the app (demo works without the lamp)</Pill>
        </div>
      </section>

      {/* ---------- DESIGN SYSTEM ---------- */}
      <section className="i-band" id="system">
        <Head eyebrow="DESIGN SYSTEM" title="One system for the website and the app." />
        <div className="i-grid">
          <article className="i-card">
            <p className="i-label">Color</p>
            <div className="i-swatches">
              {[
                ["Black", "#000000"],
                ["Paper", "#F3F5F7"],
                ["White", "#FFFFFF"],
                ["Ink", "#0C0E10"],
                ["Blue", "#2E65C0"],
              ].map(([n, h]) => (
                <div key={n}>
                  <span className="i-swatch" style={{ background: h }} />
                  <p className="i-sw-n">{n}</p>
                  <p className="i-sw-h">{h}</p>
                </div>
              ))}
            </div>
            <span className="i-gradient" />
            <p className="i-caption">Glow — the lamp’s light, used only for live states</p>
          </article>
          <article className="i-card">
            <p className="i-label">Type</p>
            <p className="i-type-display">Raleway SemiBold — headlines</p>
            <p className="i-type-num i-num">Wanted Sans — numbers 25:00</p>
            <p className="i-type-body">Inter Regular / Medium — body and labels</p>
          </article>
          <article className="i-card">
            <p className="i-label">Shape &amp; components</p>
            <div className="i-radii">
              {[14, 28, 44].map((r) => (
                <div key={r}>
                  <span style={{ borderRadius: r }} data-dark={r === 44 ? "yes" : "no"} />
                  <p className="i-sw-h">r {r}</p>
                </div>
              ))}
            </div>
            <div className="i-row">
              <span className="i-pill i-pill--dark i-pill--static">25m</span>
              <span className="i-pill i-pill--paper i-pill--static">45m</span>
            </div>
            <div className="i-ruler" aria-hidden="true">
              {Array.from({ length: 21 }, (_, i) => (
                <span key={i} data-kind={i === 10 ? "mid" : i % 5 === 0 ? "major" : "minor"} />
              ))}
            </div>
          </article>
        </div>
      </section>

      {/* ---------- SPECS ---------- */}
      <section className="i-band" id="specs">
        <Head eyebrow="SPECS & MAKING" title="From render to a working prototype." />
        <div className="i-grid i-grid--2">
          <article className="i-card">
            <dl className="i-specs">
              {SPECS.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            <div className="i-row i-row--wrap">
              {["ESP32", "Supabase", "GitHub", "GitHub Pages"].map((t) => (
                <span key={t} className="i-pill i-pill--paper i-pill--static">{t}</span>
              ))}
            </div>
          </article>
          <div className="i-ph-grid">
            <Placeholder label="AI ideation render" />
            <Placeholder label="Real prototype, same angle" />
            <Placeholder label="Joint & fastening detail" />
            <Placeholder label="Circuit — ESP32 + MPU6050" />
          </div>
        </div>
      </section>

      {/* ---------- FOOTER ---------- */}
      <footer className="i-band i-band--dark i-footer">
        <div className="i-footer-row">
          <div>
            <p className="i-footer-logo">NEMO LIGHT</p>
            <p className="i-lead">Light tells the time, not sound.</p>
            <div className="i-row">
              <Pill href={REPO_URL} variant="ghost">GitHub repository ↗</Pill>
              <Pill href="#/app">Live app ↗</Pill>
            </div>
          </div>
          <a className="i-qr" href={APP_URL}>
            <img src={`${BASE}images/app/qr-app.svg`} alt="QR code to open the NEMO LIGHT app" width={160} height={160} />
            <span>Scan to open the app</span>
          </a>
        </div>
        <p className="i-credit">조세영 · 2024220026 · Design Prototyping 26-02 · Korea University</p>
      </footer>
    </div>
  )
}

function Head({ eyebrow, title, lead, dark }: { eyebrow: string; title: string; lead?: string; dark?: boolean }) {
  return (
    <header className={`i-head ${dark ? "i-head--dark" : ""}`}>
      <p className="i-eyebrow">{eyebrow}</p>
      <h2 className="i-h2">{title}</h2>
      {lead && <p className="i-lead">{lead}</p>}
    </header>
  )
}
