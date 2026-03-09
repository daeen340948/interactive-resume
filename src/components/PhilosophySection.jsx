import { processTimeline, workingStyle } from "../data/content";
import InteractiveCard from "./InteractiveCard";
import SectionHeading from "./SectionHeading";

export default function PhilosophySection({ recruiterMode }) {
  const principles = recruiterMode
    ? workingStyle.principles.slice(0, 3)
    : workingStyle.principles;

  return (
    <section className="section" id="process">
      <SectionHeading
        eyebrow="WORKING STYLE"
        title="Calm systems come from clear operating habits."
        subtitle="I keep the process light but deliberate: understand the friction, ship leverage, and document the handoff."
      />

      <div className="process-layout">
        <div className="process-timeline" role="list" aria-label="Working process">
          {processTimeline.map((item, index) => (
            <article className="process-step reveal-on-scroll" key={item.title} role="listitem">
              <p className="process-step__index">{item.step}</p>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
              {index < processTimeline.length - 1 ? <span className="process-step__line" aria-hidden="true" /> : null}
            </article>
          ))}
        </div>

        <InteractiveCard className="process-principles" glow="rgba(120, 216, 255, 0.22)">
          <p className="chip">Working style</p>
          <p className="process-principles__lead">{workingStyle.lead}</p>
          <ul>
            {principles.map((principle) => (
              <li key={principle}>{principle}</li>
            ))}
          </ul>
          <p className="process-principles__note">{workingStyle.note}</p>
        </InteractiveCard>
      </div>
    </section>
  );
}
