import { trustStrip } from "../data/content";

export default function TrustStrip() {
  return (
    <section className="trust-strip" aria-label="Trust highlights">
      <div className="trust-strip__inner glass-panel">
        {trustStrip.map((item) => (
          <span key={item.label} className={`trust-strip__item trust-strip__item--${item.tone}`.trim()}>
            <span className="trust-strip__dot" aria-hidden="true" />
            <span>{item.label}</span>
          </span>
        ))}
      </div>
    </section>
  );
}
