import { useEffect, useRef, useState } from "react";

function clamp(value, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value));
}

export default function useWorkflowPhaseController({
  trigger,
  durationMs,
  replayOnRetrigger = false,
}) {
  const [progress, setProgress] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const rafRef = useRef(0);
  const startedRef = useRef(false);
  const startedAtRef = useRef(0);

  useEffect(() => {
    if (!trigger) return undefined;
    if (startedRef.current && !replayOnRetrigger) return undefined;

    startedRef.current = true;
    startedAtRef.current = 0;

    const animate = (timestamp) => {
      if (!startedAtRef.current) startedAtRef.current = timestamp;
      const elapsed = timestamp - startedAtRef.current;
      const next = clamp(elapsed / durationMs);

      setProgress(next);

      if (next < 1) {
        rafRef.current = window.requestAnimationFrame(animate);
      } else {
        setIsPlaying(false);
      }
    };

    rafRef.current = window.requestAnimationFrame(() => {
      setProgress(0);
      setIsPlaying(true);
      startedAtRef.current = 0;
      rafRef.current = window.requestAnimationFrame(animate);
    });

    return () => {
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, [trigger, durationMs, replayOnRetrigger]);

  return {
    progress,
    isPlaying,
    isComplete: progress >= 1,
  };
}
