import { useRef } from "react";
import { beforeAfter, impact, miniCaseFlow } from "../data/content";
import useSectionProgress from "../hooks/useSectionProgress";
import InteractiveCard from "./InteractiveCard";
import SectionHeading from "./SectionHeading";

export default function ImpactSection() {
  const sectionRef = useRef(null);
  const progress = useSectionProgress(sectionRef);
  const calmState = progress > 0.62;

  return (
    <section
      className={`section impact-section ${calmState ? "is-calm" : ""}`.trim()}
      id="impact"
      ref={sectionRef}
      style={{
        "--impact-head-shift": `${(-18 * progress).toFixed(2)}px`,
        "--impact-bg-shift": `${(26 * progress).toFixed(2)}px`,
        "--impact-card-shift": `${(-12 * progress).toFixed(2)}px`,
      }}
    >
      <div className="impact-parallax-head">
        <SectionHeading
          eyebrow="WHAT I DO / OUTCOMES"
          title="From Heavy Workflows to Calm Execution"
          subtitle={impact.intro}
        />
      </div>

      <div className="impact-services-grid">
        <div className="impact-card-parallax">
          <InteractiveCard
            className="impact-services-card reveal-on-scroll"
            glow="rgba(122, 225, 255, 0.2)"
          >
            <h3>Where I create leverage</h3>
            <ul className="impact-points">
              {impact.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            <p>{impact.outro}</p>
          </InteractiveCard>
        </div>

        <InteractiveCard
          className="impact-services-card reveal-on-scroll reveal-delay-1"
          glow="rgba(94, 156, 255, 0.2)"
        >
          <h3>What changes first</h3>
          <p className="impact-highlight">{impact.highlight}</p>
          <p className="impact-cadence">{impact.cadence}</p>
        </InteractiveCard>
      </div>

      <div className="workflow-compare">
        <article className="workflow-compare__card workflow-compare__card--before reveal-on-scroll">
          <p className="chip chip--magenta">Before</p>
          <h3>{beforeAfter.beforeTitle}</h3>
          <ul>
            {beforeAfter.beforeItems.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </article>

        <article className="workflow-compare__card workflow-compare__card--after reveal-on-scroll reveal-delay-2">
          <p className="chip">After</p>
          <h3>{beforeAfter.afterTitle}</h3>
          <ul>
            {beforeAfter.afterItems.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </article>
      </div>

      <InteractiveCard className="mini-case reveal-on-scroll reveal-delay-1" glow="rgba(99, 221, 255, 0.18)">
        <h3>{miniCaseFlow.title}</h3>
        <p className="mini-case__context">{miniCaseFlow.context}</p>

        <div className="mini-flow" role="list" aria-label="Mini case process flow">
          {miniCaseFlow.nodes.map((node, index) => (
            <div className="mini-flow__item" role="listitem" key={node}>
              <div className="mini-flow__node">{node}</div>
              {index < miniCaseFlow.nodes.length - 1 ? (
                <span className="mini-flow__arrow" aria-hidden="true">
                  {"->"}
                </span>
              ) : null}
            </div>
          ))}
        </div>

        <p className="mini-case__outcome">{miniCaseFlow.outcome}</p>
      </InteractiveCard>
    </section>
  );
}
