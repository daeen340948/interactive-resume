import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from "framer-motion";
import { useEffect, useMemo } from "react";
import useReducedMotionPreference from "../hooks/useReducedMotionPreference";

const blobs = [
  {
    className: "ambient-blob ambient-blob--cyan",
    animate: { x: [0, 28, -8, 0], y: [0, -24, 8, 0], scale: [1, 1.06, 0.97, 1] },
    duration: 30,
  },
  {
    className: "ambient-blob ambient-blob--violet",
    animate: { x: [0, -22, 18, 0], y: [0, 14, -26, 0], scale: [1, 0.95, 1.04, 1] },
    duration: 36,
  },
  {
    className: "ambient-blob ambient-blob--magenta",
    animate: { x: [0, 14, -16, 0], y: [0, -16, 14, 0], scale: [1, 1.03, 0.96, 1] },
    duration: 42,
  },
];

export default function AnimatedBackground() {
  const reducedMotion = useReducedMotionPreference();
  const lowPowerDevice =
    typeof navigator !== "undefined" &&
    ((navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 8) ||
      (navigator.deviceMemory && navigator.deviceMemory <= 8));
  const ambientReduced = reducedMotion || lowPowerDevice;
  const cursorX = useMotionValue(50);
  const cursorY = useMotionValue(50);
  const smoothX = useSpring(cursorX, { stiffness: 46, damping: 22, mass: 0.84 });
  const smoothY = useSpring(cursorY, { stiffness: 46, damping: 22, mass: 0.84 });
  const cursorXVar = useMotionTemplate`${smoothX}%`;
  const cursorYVar = useMotionTemplate`${smoothY}%`;

  const particles = useMemo(() => {
    const particleCount = ambientReduced ? 4 : 10;
    return Array.from({ length: particleCount }, (_, index) => {
      return {
        id: index,
        left: (index * 37) % 100,
        top: (index * 53) % 100,
        size: 1 + (index % 3),
        duration: 26 + (index % 7) * 2.8,
        delay: (index % 8) * 0.4,
      };
    });
  }, [ambientReduced]);

  useEffect(() => {
    if (ambientReduced || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      cursorX.set(50);
      cursorY.set(50);
      return undefined;
    }

    const handleMove = (event) => {
      cursorX.set((event.clientX / window.innerWidth) * 100);
      cursorY.set((event.clientY / window.innerHeight) * 100);
    };

    window.addEventListener("pointermove", handleMove, { passive: true });
    return () => window.removeEventListener("pointermove", handleMove);
  }, [cursorX, cursorY, ambientReduced]);

  return (
    <motion.div
      className="ambient"
      aria-hidden="true"
      style={{
        filter: "none",
        "--cursor-x": cursorXVar,
        "--cursor-y": cursorYVar,
        opacity: ambientReduced ? 0.22 : 0.34,
      }}
    >
      {blobs.map((blob) => (
        <motion.div
          key={blob.className}
          className={blob.className}
          animate={ambientReduced ? { x: 0, y: 0, scale: 1 } : blob.animate}
          transition={{
            repeat: ambientReduced ? 0 : Infinity,
            repeatType: "mirror",
            duration: blob.duration,
            ease: "easeInOut",
          }}
        />
      ))}

      <div className="ambient-grid" />
      <div className="ambient-scanlines" />

      <div className="ambient-particles">
        {particles.map((particle) => (
          <motion.span
            key={particle.id}
            className="ambient-particle"
            style={{
              left: `${particle.left}%`,
              top: `${particle.top}%`,
              width: `${particle.size}px`,
              height: `${particle.size}px`,
            }}
            animate={
              ambientReduced ? { y: 0, opacity: 0.12 } : { y: [0, -4, 2, 0], opacity: [0.16, 0.3, 0.12, 0.16] }
            }
            transition={{
              duration: particle.duration,
              delay: particle.delay,
              repeat: ambientReduced ? 0 : Infinity,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>

      <div className="ambient-spotlight" />
      <div className="ambient-vignette" />
    </motion.div>
  );
}
