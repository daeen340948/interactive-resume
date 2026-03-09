import { motion } from "framer-motion";
import { technicalCapabilities } from "../data/content";
import InteractiveCard from "./InteractiveCard";
import SectionHeading from "./SectionHeading";

const capabilityContext = {
  "Tools I Can Use Now":
    "Deployment-ready tools I can put into live business workflows immediately.",
  "Foundations I Am Strengthening":
    "Core technical foundations I actively deepen to expand build range and implementation quality.",
  "What I Build With These Tools":
    "Concrete workflow outputs businesses can run weekly without heavy rework.",
};

export default function CapabilitiesSection() {
  return (
    <motion.section
      className="section"
      id="capabilities"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
    >
      <SectionHeading
        eyebrow="TECHNICAL CAPABILITIES"
        title="Tools With Intent"
        subtitle="What I can use now, what I am strengthening, and what I build with it."
      />

      <div className="capability-grid">
        {technicalCapabilities.map((group, index) => (
          <motion.div
            key={group.category}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, delay: index * 0.06 }}
          >
            <InteractiveCard className="capability-card" glow="rgba(76, 213, 255, 0.2)">
              <h3>{group.category}</h3>
              <p className="capability-card__context">
                {capabilityContext[group.category] || "Practical capability signal mapped to workflow delivery."}
              </p>
              <div className="pill-wrap">
                {group.items.map((item) => (
                  <span className="pill" key={item}>
                    {item}
                  </span>
                ))}
              </div>
            </InteractiveCard>
          </motion.div>
        ))}
      </div>
    </motion.section>
  );
}
