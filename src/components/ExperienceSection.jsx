import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { experience } from "../data/content";
import InteractiveCard from "./InteractiveCard";
import SectionHeading from "./SectionHeading";

export default function ExperienceSection({ recruiterMode }) {
  const [openCaseId, setOpenCaseId] = useState(null);

  return (
    <motion.section
      className="section"
      id="experience"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
    >
      <SectionHeading
        eyebrow="EXPERIENCE"
        title="Where I Have Delivered"
        subtitle="Actionable process ownership across business, institutional, and live team environments."
      />

      <p className="experience-read-line">
        Each role below uses a before/after result line so outcomes are clear even where exact metrics are confidential.
      </p>

      <div className="experience-grid">
        {experience.map((item, index) => {
          const key = `${item.organization}-${item.role}`;
          const isOpen = openCaseId === key;
          const hasCaseStudy =
            item.caseStudy &&
            Array.isArray(item.caseStudy.changed) &&
            Array.isArray(item.caseStudy.tools) &&
            Array.isArray(item.caseStudy.constraints);

          return (
            <motion.div
              key={key}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.48, delay: index * 0.06 }}
            >
              <InteractiveCard className="experience-card" glow="rgba(109, 226, 255, 0.25)">
                <p className="chip">{item.role}</p>
                <h3>{item.organization}</h3>
                <p className="experience-card__context">{item.context}</p>

                <div className="badge-row">
                  {item.badges.map((badge) => (
                    <span className="badge" key={badge}>
                      {badge}
                    </span>
                  ))}
                </div>

                <ul>
                  {(recruiterMode ? item.bullets.slice(0, 2) : item.bullets).map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>

                <p className="experience-card__result">
                  {item.miniResult || "Mini result: measurable clarity and reliability improved in daily operations."}
                </p>
                <p className="experience-card__outcome">{item.outcome}</p>

                {hasCaseStudy ? (
                  <button
                    type="button"
                    className="experience-card__drawer-toggle"
                    onClick={() => setOpenCaseId((prev) => (prev === key ? null : key))}
                  >
                    {isOpen ? "Close Breakdown" : "Open Breakdown"}
                  </button>
                ) : null}

                <AnimatePresence>
                  {isOpen && hasCaseStudy ? (
                    <motion.div
                      className="case-drawer"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 12 }}
                      transition={{ duration: 0.22 }}
                    >
                      <p>
                        <strong>Challenge:</strong> {item.caseStudy.challenge}
                      </p>
                      <p>
                        <strong>What was messy:</strong> {item.caseStudy.messy}
                      </p>
                      <p>
                        <strong>What changed:</strong>
                      </p>
                      <ul>
                        {item.caseStudy.changed.map((line) => (
                          <li key={line}>{line}</li>
                        ))}
                      </ul>
                      <p>
                        <strong>What improved:</strong> {item.caseStudy.improved}
                      </p>
                      <p>
                        <strong>Tools used:</strong> {item.caseStudy.tools.join(" | ")}
                      </p>
                      <p>
                        <strong>Constraints:</strong> {item.caseStudy.constraints.join(" | ")}
                      </p>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </InteractiveCard>
            </motion.div>
          );
        })}
      </div>
    </motion.section>
  );
}
