import { useEffect, useState } from "react";

export default function useInViewOnce(ref, { threshold = 0.9, mobileThreshold = 0.55 } = {}) {
  const [inView, setInView] = useState(false);

  useEffect(() => {
    if (inView || typeof window === "undefined") return undefined;
    const node = ref.current;
    if (!node) return undefined;

    const thresholdValue = window.matchMedia("(max-width: 900px)").matches ? mobileThreshold : threshold;

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (!entry) return;

        if (entry.isIntersecting && entry.intersectionRatio >= thresholdValue) {
          setInView(true);
          observer.disconnect();
        }
      },
      {
        threshold: [0, 0.2, 0.4, 0.6, 0.8, 0.92, 1],
      },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [inView, mobileThreshold, ref, threshold]);

  return inView;
}
