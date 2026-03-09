import { motion } from "framer-motion";
import { values } from "../data/content";
import InteractiveCard from "./InteractiveCard";
import SectionHeading from "./SectionHeading";

export default function ValuesSection({ recruiterMode }) {
  const visibleValues = recruiterMode ? values.slice(0, 2) : values;

  return (
    <motion.section
      className="section section--tight"
      id="values"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
    >
      <SectionHeading
        eyebrow="VALUES & WORK STYLE"
        title="Operating Principles"
        subtitle="Calm collaboration, clear communication, and measurable outcomes."
      />

      <p className="values-read-line">
        These are operating rules I apply during delivery so teams get usable systems, not one-off demos.
      </p>

      <div className="values-layout values-layout--compact">
        <InteractiveCard className="values-manifesto" glow="rgba(131, 147, 255, 0.26)">
          <p className="values-hero-line">I build systems teams can actually run.</p>
          <p>
            Good operations design should be practical, clear, and easy to maintain after handoff.
          </p>
        </InteractiveCard>

        <div className="values-grid">
          {visibleValues.map((line, index) => (
            <motion.blockquote
              key={line}
              className="value-item glass-panel"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.42, delay: index * 0.05 }}
            >
              <p>{line}</p>
            </motion.blockquote>
          ))}
        </div>
      </div>
    </motion.section>
  );
}
