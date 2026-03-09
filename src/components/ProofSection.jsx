import { globalPresence, proofLenses, selectedProof } from "../data/content";
import InteractiveCard from "./InteractiveCard";
import SectionHeading from "./SectionHeading";

function lensScore(item, lensId) {
  if (!item.lenses || !lensId) return 0;
  const index = item.lenses.indexOf(lensId);
  return index === -1 ? 0 : 10 - index;
}

export default function ProofSection({ recruiterMode, activeLens }) {
  const activeLensData = proofLenses.find((item) => item.id === activeLens) || proofLenses[0];
  const featurePoints = recruiterMode
    ? selectedProof.featurePoints.slice(0, 2)
    : selectedProof.featurePoints;
  const markerItems = [...selectedProof.markers]
    .map((item, index) => ({ ...item, _score: lensScore(item, activeLens), _index: index }))
    .sort((a, b) => b._score - a._score || a._index - b._index)
    .slice(0, recruiterMode ? 3 : selectedProof.markers.length);
  const proofCards = [...selectedProof.cards]
    .map((item, index) => ({ ...item, _score: lensScore(item, activeLens), _index: index }))
    .sort((a, b) => b._score - a._score || a._index - b._index);

  return (
    <section className="section" id="proof">
      <SectionHeading
        eyebrow="SELECTED PROOF"
        title="A curated signal set, not a stacked resume."
        subtitle={selectedProof.intro}
      />

      <div className="proof-curation">
        <InteractiveCard className="proof-feature" glow="rgba(108, 220, 255, 0.24)">
          <p className="chip">Curator note</p>
          <h3>{selectedProof.featureTitle}</h3>
          <p className="proof-feature__lead">{selectedProof.featureBody}</p>
          <div className="proof-feature__lens">
            <span className="proof-feature__lens-label">Current lens</span>
            <strong>{activeLensData.label}</strong>
            <p>{activeLensData.description}</p>
          </div>
          <ul className="proof-feature__points">
            {featurePoints.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </InteractiveCard>

        <div className="proof-markers">
          {markerItems.map((item) => (
            <div
              key={item.label}
            >
              <InteractiveCard className={`proof-marker ${item._score ? "is-focused" : ""}`.trim()} glow="rgba(106, 219, 255, 0.2)">
                <span className="proof-marker__value">{item.value}</span>
                <p className="proof-marker__label">{item.label}</p>
                <p className="proof-marker__note">{item.note}</p>
              </InteractiveCard>
            </div>
          ))}
        </div>
      </div>

      <div className="proof-curation__grid">
        {proofCards.map((item) => (
          <div
            key={item.title}
            className={item.size === "wide" ? "proof-curation__grid-item proof-curation__grid-item--wide" : "proof-curation__grid-item"}
          >
            <InteractiveCard
              className={`proof-card ${item.size === "wide" ? "proof-card--wide" : ""} ${
                item._score ? "proof-card--focused" : "proof-card--contextual"
              }`.trim()}
              glow="rgba(106, 219, 255, 0.22)"
            >
              <div className="proof-card__head">
                <p className="proof-card__label">{item.label}</p>
                {item.metric ? <span className="proof-card__metric-badge">{item.metric}</span> : null}
              </div>
              <h3>{item.title}</h3>
              <p className="proof-card__context">{item.context}</p>
              <p className="proof-card__summary">{item.summary}</p>
              <p className="proof-card__signal">{item.signal}</p>
              <div className="badge-row">
                {item.tags.map((tag) => (
                  <span className="badge" key={tag}>
                    {tag}
                  </span>
                ))}
              </div>
            </InteractiveCard>
          </div>
        ))}
      </div>

      <div className="proof-presence">
        <InteractiveCard className="proof-presence__story" glow="rgba(120, 204, 255, 0.2)">
          <p className="chip">Global presence</p>
          <h3>{globalPresence.title}</h3>
          <p className="proof-presence__body">{globalPresence.body}</p>
          <ul className="proof-presence__highlights">
            {(recruiterMode ? globalPresence.highlights.slice(0, 2) : globalPresence.highlights).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </InteractiveCard>

        <div className="proof-presence__media">
          {globalPresence.images.map((item, index) => (
            <article
              key={item.title}
              className={`proof-presence__card proof-presence__card--${index + 1}`.trim()}
            >
              <div className="proof-presence__image-wrap">
                <img
                  src={item.src}
                  alt={item.alt}
                  width={item.width}
                  height={item.height}
                  loading="lazy"
                  style={{ objectPosition: item.objectPosition || "50% 50%" }}
                />
              </div>
              <div className="proof-presence__card-body glass-panel">
                <p className="proof-presence__card-kicker">{item.subtitle}</p>
                <h4>{item.title}</h4>
                <p>{item.detail}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
