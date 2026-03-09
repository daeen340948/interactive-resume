import { motion } from "framer-motion";
import { experienceRadar, toolOutcomeMatrix } from "../data/content";
import InteractiveCard from "./InteractiveCard";
import SectionHeading from "./SectionHeading";

function buildRadarPoints(values, centerX, centerY, radius) {
  return values
    .map((value, index) => {
      const angle = -Math.PI / 2 + (index * 2 * Math.PI) / values.length;
      const scaledRadius = radius * (value.value / 100);
      const x = centerX + Math.cos(angle) * scaledRadius;
      const y = centerY + Math.sin(angle) * scaledRadius;
      return `${x},${y}`;
    })
    .join(" ");
}

export default function DataVizSection() {
  const polygonPoints = buildRadarPoints(experienceRadar, 110, 110, 78);

  return (
    <motion.section
      className="section"
      id="insights"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
    >
      <SectionHeading
        eyebrow="CAPABILITY SIGNALS"
        title="Capability Signals"
        subtitle="A compact read on strengths and tool-to-outcome fit."
      />

      <div className="data-viz-grid">
        <InteractiveCard className="radar-card" glow="rgba(120, 181, 255, 0.24)">
          <h3>Experience Radar</h3>
          <p className="data-viz__read">
            Read this as operational reliability: larger coverage means stronger delivery discipline in live workflows.
          </p>
          <svg viewBox="0 0 220 220" className="radar-svg" role="img" aria-label="Experience radar chart">
            {[22, 44, 66, 88].map((ring) => (
              <circle key={ring} cx="110" cy="110" r={ring} className="radar-ring" />
            ))}
            {experienceRadar.map((item, index) => {
              const angle = -Math.PI / 2 + (index * 2 * Math.PI) / experienceRadar.length;
              const x = 110 + Math.cos(angle) * 92;
              const y = 110 + Math.sin(angle) * 92;
              return (
                <g key={item.label}>
                  <line x1="110" y1="110" x2={x} y2={y} className="radar-axis" />
                  <text x={x} y={y} className="radar-label">
                    {item.label}
                  </text>
                </g>
              );
            })}
            <motion.polygon
              points={polygonPoints}
              className="radar-shape"
              initial={{ opacity: 0.1, scale: 0.7, transformOrigin: "110px 110px" }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            />
          </svg>
        </InteractiveCard>

        <InteractiveCard className="matrix-card" glow="rgba(102, 228, 255, 0.22)">
          <h3>Tool-to-Outcome Matrix</h3>
          <p className="data-viz__read">
            Each row maps a tool directly to business impact, so the section shows execution relevance, not just skills.
          </p>
          <div className="matrix-list">
            {toolOutcomeMatrix.map((item, index) => (
              <div className="matrix-row" key={item.tool}>
                <div>
                  <p className="matrix-row__tool">{item.tool}</p>
                  <p className="matrix-row__outcome">{item.outcome}</p>
                </div>
                <div className="matrix-row__bar">
                  <motion.span
                    initial={{ width: 0 }}
                    whileInView={{ width: `${item.score}%` }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.08, duration: 0.45 }}
                  />
                </div>
              </div>
            ))}
          </div>
        </InteractiveCard>
      </div>
    </motion.section>
  );
}
