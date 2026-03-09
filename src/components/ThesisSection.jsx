import { operatorPhilosophy, thesis } from "../data/content";
import InteractiveCard from "./InteractiveCard";
import SectionHeading from "./SectionHeading";
import SystemMapPanel from "./SystemMapPanel";

export default function ThesisSection() {
  return (
    <section className="section section--tight" id="thesis">
      <SectionHeading
        eyebrow="OPERATING THESIS"
        title="Build systems that make teams feel lighter, not busier."
        subtitle="The page is organized around a simple idea: remove drag, create clarity, and keep the operating rhythm calm."
      />

      <div className="thesis-layout">
        <InteractiveCard className="thesis-frame" glow="rgba(104, 219, 255, 0.22)">
          <p className="chip">Core idea</p>
          <p className="thesis-frame__statement">{thesis.statement}</p>

          <div className="thesis-frame__lanes">
            <div className="thesis-lane">
              <p className="thesis-lane__label">Before</p>
              <ul>
                {thesis.before.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="thesis-lane thesis-lane--after">
              <p className="thesis-lane__label">After</p>
              <ul>
                {thesis.after.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>

          <p className="thesis-frame__closing">{thesis.closing}</p>
        </InteractiveCard>

        <div className="thesis-side">
          <div>
            <SystemMapPanel />
          </div>

          <div>
            <InteractiveCard className="operator-philosophy" glow="rgba(95, 174, 255, 0.18)">
              <p className="chip">{operatorPhilosophy.eyebrow}</p>
              <h3>{operatorPhilosophy.title}</h3>
              <div className="operator-philosophy__grid">
                {operatorPhilosophy.principles.map((principle, index) => (
                  <div className="operator-principle" key={principle}>
                    <span className="operator-principle__index">{String(index + 1).padStart(2, "0")}</span>
                    <p>{principle}</p>
                  </div>
                ))}
              </div>
            </InteractiveCard>
          </div>
        </div>
      </div>
    </section>
  );
}
