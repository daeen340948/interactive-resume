import { motion } from "framer-motion";
import { education } from "../data/content";
import InteractiveCard from "./InteractiveCard";
import SectionHeading from "./SectionHeading";

export default function EducationSection() {
  return (
    <motion.section
      className="section"
      id="education"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
    >
      <SectionHeading
        eyebrow="EDUCATION & ACADEMIC FOUNDATIONS"
        title="Disciplined Foundations"
        subtitle="Analytical training, structured thinking, and communication under pressure."
      />

      <p className="education-read-line">
        These credentials are included as execution signals: structured reasoning, technical discipline, and pressure-tested communication.
      </p>

      <div className="timeline" role="list">
        <motion.div
          className="timeline__line"
          initial={{ scaleY: 0 }}
          whileInView={{ scaleY: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        />

        {education.map((item, index) => (
          <motion.div
            className="timeline__item"
            role="listitem"
            key={item.title}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5, delay: index * 0.06 }}
          >
            <span className="timeline__cue" aria-hidden="true">
              {item.cue}
            </span>
            <InteractiveCard className="timeline__card" glow="rgba(153, 117, 255, 0.24)">
              <p className="chip">{item.label}</p>
              <h3>{item.title}</h3>
              <p className="timeline__institution">{item.institution}</p>
              <p>{item.details}</p>
            </InteractiveCard>
          </motion.div>
        ))}
      </div>
    </motion.section>
  );
}
