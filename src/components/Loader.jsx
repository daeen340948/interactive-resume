import { motion } from "framer-motion";
import { useEffect, useState } from "react";

const bootLines = [
  "Loading systems...",
  "Running clarity checks...",
  "Activating proof layers...",
  "Stabilizing workflow map...",
];

export default function Loader({ onSkip }) {
  const [lineIndex, setLineIndex] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setLineIndex((prev) => (prev + 1) % bootLines.length);
    }, 420);

    return () => window.clearInterval(interval);
  }, []);

  return (
    <motion.div
      className="loader"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } }}
    >
      <motion.div
        className="loader__core"
        initial={{ scale: 0.84, opacity: 0.5 }}
        animate={{ scale: [0.95, 1.02, 0.98], opacity: [0.55, 1, 0.75] }}
        transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
      />
      <motion.p
        className="loader__text"
        key={bootLines[lineIndex]}
        initial={{ y: 10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.2 }}
      >
        {bootLines[lineIndex]}
      </motion.p>
      <button type="button" className="loader__skip" onClick={onSkip}>
        Skip intro
      </button>
    </motion.div>
  );
}
