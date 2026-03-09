import { useEffect, useState } from "react";

function getReducedMotionState() {
  if (typeof window === "undefined") return false;

  const systemPrefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const manualReduced = document.documentElement.classList.contains("motion-reduced");
  return systemPrefersReduced || manualReduced;
}

export default function useReducedMotionPreference() {
  const [reducedMotion, setReducedMotion] = useState(getReducedMotionState);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(getReducedMotionState());

    update();

    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener("change", update);
    } else {
      mediaQuery.addListener(update);
    }

    // Reflect manual animation toggle from the command palette (class on <html>).
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    return () => {
      observer.disconnect();
      if (mediaQuery.removeEventListener) {
        mediaQuery.removeEventListener("change", update);
      } else {
        mediaQuery.removeListener(update);
      }
    };
  }, []);

  return reducedMotion;
}
