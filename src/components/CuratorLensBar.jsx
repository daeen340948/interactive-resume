import { proofLenses } from "../data/content";

export default function CuratorLensBar({ activeLens, onSelectLens }) {
  const currentLens = proofLenses.find((item) => item.id === activeLens) || proofLenses[0];

  return (
    <section className="curator-bar" id="curator" aria-label="Curator mode">
      <div className="curator-bar__inner glass-panel">
        <div className="curator-bar__copy">
          <p className="curator-bar__eyebrow">Curator mode</p>
          <p className="curator-bar__title">{currentLens.title}</p>
          <p className="curator-bar__note">{currentLens.description}</p>
        </div>

        <div className="curator-bar__controls" role="tablist" aria-label="Proof lens selection">
          {proofLenses.map((lens) => (
            <button
              key={lens.id}
              type="button"
              role="tab"
              aria-selected={activeLens === lens.id}
              className={`curator-pill ${activeLens === lens.id ? "is-active" : ""}`.trim()}
              onClick={() => onSelectLens(lens.id)}
            >
              {lens.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
