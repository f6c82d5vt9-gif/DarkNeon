import { SPECS } from "../product"

export function SpecRow() {
  return (
    <section className="spec-row" id="product" aria-label="제품 스펙">
      {SPECS.map((spec) => (
        <div className="spec" key={spec.label}>
          <p className="spec-value t-num">
            {spec.value}
            {spec.unit && <span className="spec-unit">{spec.unit}</span>}
          </p>
          <p className="spec-label t-label">{spec.label}</p>
        </div>
      ))}
    </section>
  )
}
