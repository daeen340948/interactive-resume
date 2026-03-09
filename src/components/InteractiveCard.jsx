import { motion, useMotionTemplate, useMotionValue } from "framer-motion";
import { useRef } from "react";

export default function InteractiveCard({
  children,
  className = "",
  glow = "rgba(102, 196, 255, 0.28)",
}) {
  const cardRef = useRef(null);
  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const lift = useMotionValue(0);
  const scale = useMotionValue(1);

  // Multi-layer transform keeps the card premium while staying readable.
  const transform = useMotionTemplate`perspective(1200px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(${lift}px) scale(${scale})`;

  const handleMouseMove = (event) => {
    const card = cardRef.current;
    if (!card) return;

    const bounds = card.getBoundingClientRect();
    const px = (event.clientX - bounds.left) / bounds.width;
    const py = (event.clientY - bounds.top) / bounds.height;

    const offsetX = px - 0.5;
    const offsetY = py - 0.5;

    rotateX.set(offsetY * -8);
    rotateY.set(offsetX * 9);
    lift.set(8);
    scale.set(1.012);

    card.style.setProperty("--px", `${Math.round(px * 100)}%`);
    card.style.setProperty("--py", `${Math.round(py * 100)}%`);
  };

  const resetCard = () => {
    const card = cardRef.current;
    if (card) {
      card.style.setProperty("--px", "50%");
      card.style.setProperty("--py", "50%");
    }

    rotateX.set(0);
    rotateY.set(0);
    lift.set(0);
    scale.set(1);
  };

  return (
    <motion.article
      ref={cardRef}
      className={`interactive-card ${className}`.trim()}
      style={{ transform, "--card-glow": glow }}
      onMouseMove={handleMouseMove}
      onMouseLeave={resetCard}
      whileHover={{ y: -5 }}
      transition={{ type: "spring", stiffness: 220, damping: 20, mass: 0.75 }}
    >
      <div className="interactive-card__sheen" aria-hidden="true" />
      <div className="interactive-card__inner">{children}</div>
    </motion.article>
  );
}
