import { PROCESS } from "../product"

export function ProcessCards() {
  const base = import.meta.env.BASE_URL
  return (
    <section className="process" id="build" aria-label="제작 과정">
      <h2 className="t-h2">어떻게 만들었나</h2>
      <div className="process-grid">
        {PROCESS.map((step, index) => (
          <article className="card process-card" key={step.title}>
            <img
              className="process-image"
              src={`${base}images/nemo/${step.image}`}
              alt=""
              loading="lazy"
            />
            <p className="process-index t-caption">0{index + 1}</p>
            <h3 className="t-h3">{step.title}</h3>
            <p className="process-text t-body">{step.text}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
