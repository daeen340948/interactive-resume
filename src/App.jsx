import { AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import AnimatedBackground from "./components/AnimatedBackground";
import AvailabilitySection from "./components/AvailabilitySection";
import BackToTopButton from "./components/BackToTopButton";
import BuildsSection from "./components/BuildsSection";
import CommandPalette from "./components/CommandPalette";
import CuratorLensBar from "./components/CuratorLensBar";
import Footer from "./components/Footer";
import HeroSection from "./components/HeroSection";
import HeroIntro from "./components/HeroIntro";
import Loader from "./components/Loader";
import MobileActionBar from "./components/MobileActionBar";
import PhilosophySection from "./components/PhilosophySection";
import ProofSection from "./components/ProofSection";
import ScrollProgress from "./components/ScrollProgress";
import StickyNav from "./components/StickyNav";
import ThesisSection from "./components/ThesisSection";
import TrustStrip from "./components/TrustStrip";

function App() {
  const [loaded, setLoaded] = useState(false);
  const [proofLens, setProofLens] = useState(() => {
    if (typeof window === "undefined") return "operator";
    return window.localStorage.getItem("proof_lens") || "operator";
  });
  const [recruiterMode, setRecruiterMode] = useState(() => {
    if (typeof window === "undefined") return false;
    const savedMode = window.localStorage.getItem("recruiter_mode");
    if (savedMode === null) return false;
    return savedMode === "1";
  });
  const [motionReduced, setMotionReduced] = useState(() => {
    if (typeof window === "undefined") return false;
    return window.localStorage.getItem("motion_reduced") === "1";
  });

  useEffect(() => {
    let introSeen = false;
    try {
      introSeen = window.sessionStorage.getItem("intro_seen") === "1";
    } catch {
      introSeen = false;
    }

    const timer = window.setTimeout(() => {
      setLoaded(true);
      try {
        window.sessionStorage.setItem("intro_seen", "1");
      } catch {
        // no-op: storage may be unavailable in some browser privacy modes
      }
    }, introSeen ? 320 : 1450);

    // Hard fallback so the app shell never stays hidden if intro/session logic fails.
    const failsafe = window.setTimeout(() => {
      setLoaded(true);
    }, 2600);

    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(failsafe);
    };
  }, []);

  useEffect(() => {
    window.localStorage.setItem("proof_lens", proofLens);
  }, [proofLens]);

  useEffect(() => {
    window.localStorage.setItem("recruiter_mode", recruiterMode ? "1" : "0");
  }, [recruiterMode]);

  useEffect(() => {
    window.localStorage.setItem("motion_reduced", motionReduced ? "1" : "0");
    document.documentElement.classList.toggle("motion-reduced", motionReduced);
  }, [motionReduced]);

  useEffect(() => {
    const magneticButtons = Array.from(document.querySelectorAll(".magnetic"));

    const listeners = magneticButtons.map((button) => {
      const onMove = (event) => {
        const bounds = button.getBoundingClientRect();
        const x = event.clientX - bounds.left;
        const y = event.clientY - bounds.top;
        const dx = (x - bounds.width / 2) / bounds.width;
        const dy = (y - bounds.height / 2) / bounds.height;

        button.style.setProperty("--bx", `${Math.round(x)}px`);
        button.style.setProperty("--by", `${Math.round(y)}px`);
        button.style.setProperty("--mbx", `${(dx * 7).toFixed(2)}px`);
        button.style.setProperty("--mby", `${(dy * 7).toFixed(2)}px`);
      };

      const onLeave = () => {
        button.style.setProperty("--mbx", "0px");
        button.style.setProperty("--mby", "0px");
      };

      button.addEventListener("mousemove", onMove);
      button.addEventListener("mouseleave", onLeave);

      return () => {
        button.removeEventListener("mousemove", onMove);
        button.removeEventListener("mouseleave", onLeave);
      };
    });

    return () => listeners.forEach((cleanup) => cleanup());
  }, [loaded, recruiterMode]);

  useEffect(() => {
    const targets = Array.from(document.querySelectorAll(".reveal-on-scroll"));
    if (!targets.length) return undefined;
    document.documentElement.classList.add("js-reveal-enabled");

    // Unified scroll-reveal pattern for cards/sections without extra libraries.
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2, rootMargin: "0px 0px -8% 0px" },
    );

    targets.forEach((target) => observer.observe(target));

    const failsafe = window.setTimeout(() => {
      targets.forEach((target) => target.classList.add("is-visible"));
    }, 1400);

    return () => {
      observer.disconnect();
      window.clearTimeout(failsafe);
      document.documentElement.classList.remove("js-reveal-enabled");
    };
  }, [loaded, recruiterMode]);

  const skipIntro = () => {
    setLoaded(true);
    try {
      window.sessionStorage.setItem("intro_seen", "1");
    } catch {
      // no-op
    }
  };

  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <ScrollProgress />
      <AnimatedBackground />
      <StickyNav
        recruiterMode={recruiterMode}
        onToggleRecruiterMode={() => setRecruiterMode((prev) => !prev)}
      />
      <CommandPalette
        activeLens={proofLens}
        recruiterMode={recruiterMode}
        motionReduced={motionReduced}
        onSelectProofLens={setProofLens}
        onToggleRecruiterMode={() => setRecruiterMode((prev) => !prev)}
        onToggleMotionReduced={() => setMotionReduced((prev) => !prev)}
      />

      <AnimatePresence>{!loaded ? <Loader onSkip={skipIntro} /> : null}</AnimatePresence>

      {loaded ? <HeroIntro /> : null}

      <div
        id="main-content"
        className={`app-shell ${loaded ? "app-shell--ready" : ""} ${
          recruiterMode ? "app-shell--recruiter" : ""
        }`.trim()}
      >
        <HeroSection />
        <TrustStrip />
        <CuratorLensBar activeLens={proofLens} onSelectLens={setProofLens} />
        <main>
          <ThesisSection />
          <ProofSection recruiterMode={recruiterMode} activeLens={proofLens} />
          <BuildsSection activeLens={proofLens} />
          <PhilosophySection recruiterMode={recruiterMode} />
          <AvailabilitySection />
        </main>
        <Footer />
      </div>

      <MobileActionBar />
      <BackToTopButton />
    </>
  );
}

export default App;
