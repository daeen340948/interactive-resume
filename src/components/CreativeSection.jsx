import { motion } from "framer-motion";
import { creativeWork } from "../data/content";
import InteractiveCard from "./InteractiveCard";
import SectionHeading from "./SectionHeading";

export default function CreativeSection({ recruiterMode }) {
  return (
    <motion.section
      className="section"
      id="creative"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
    >
      <SectionHeading
        eyebrow="CREATIVE & PUBLIC-FACING WORK"
        title="Communication Under Real Conditions"
        subtitle="Public storytelling and live production leadership that strengthened clarity and execution."
      />

      <p className="creative-read-line">
        This section is here as business context: evidence of communication reliability, audience clarity, and delivery cadence.
      </p>

      <div className="creative-grid">
        {creativeWork.map((item, index) => (
          <motion.div
            key={item.title}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.48, delay: index * 0.08 }}
          >
            <InteractiveCard className="creative-card" glow="rgba(244, 115, 202, 0.24)">
              <p className="chip chip--magenta">{item.tag}</p>
              <h3>{item.title}</h3>
              <p className="creative-card__subtitle">{item.subtitle}</p>
              <p>{item.summary}</p>
              <ul>
                {(recruiterMode ? item.bullets.slice(0, 2) : item.bullets).map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            </InteractiveCard>
          </motion.div>
        ))}
      </div>
    </motion.section>
  );
}
