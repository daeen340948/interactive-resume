import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, useSpring, useTransform } from "framer-motion";
import "./HeroIntro.css";

type Phase = "boot" | "quote" | "chaos" | "capture" | "route" | "calm";

type Ticket = {
  id: number;
  label: string;
  x: number;
  y: number;
  width: number;
  driftX: number;
  driftY: number;
  rotation: number;
  delay: number;
  targetStage: number;
  layer: number;
};

type Stage = {
  id: string;
  title: string;
  subtitle: string;
  tooltip: string;
};

const QUOTE = "I build calm out of chaos.";

const TASK_LABELS = [
  "Manual email follow-up",
  "Slack ping",
  "Spreadsheet update",
  "CRM copy-paste",
  "Approval stuck",
  "Missed handoff",
  "Unread client request",
  "Status unknown",
  "Manual reminder",
  "Owner unclear",
  "Duplicate entry",
  "Escalation queue",
  "No intake form",
  "Routing confusion",
  "Invoice mismatch",
  "Unlogged update",
  "SOP drift",
  "Data cleanup",
  "Follow-up pending",
  "Context lost",
  "Backlog spike",
  "Channel mismatch",
  "Manual export",
  "Urgent thread",
  "No SLA owner",
  "Patch in sheet",
  "Approval loop",
  "Client ping",
];

const STAGES: Stage[] = [
  {
    id: "intake",
    title: "Intake",
    subtitle: "Collect every request",
    tooltip: "All channels funnel into one intake lane.",
  },
  {
    id: "route",
    title: "Route",
    subtitle: "Send to right owner",
    tooltip: "Rules map priority, owner, and SLA.",
  },
  {
    id: "validate",
    title: "Validate",
    subtitle: "Check required data",
    tooltip: "Validation prevents broken handoffs.",
  },
  {
    id: "log",
    title: "Log",
    subtitle: "Keep one source of truth",
    tooltip: "Every state change is tracked once.",
  },
  {
    id: "notify",
    title: "Notify",
    subtitle: "Close the loop",
    tooltip: "Automatic follow-up informs stakeholders.",
  },
];

const STAGE_X = [12, 30, 50, 70, 88];
const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const seeded = (seed: number): number => {
  const v = Math.sin(seed * 987.321) * 43758.5453;
  return v - Math.floor(v);
};

const createTickets = (count: number): Ticket[] =>
  Array.from({ length: count }, (_, index) => {
    const layer = Math.floor(index / STAGES.length);
    return {
      id: index,
      label: TASK_LABELS[index % TASK_LABELS.length],
      x: 8 + seeded(index + 11) * 84,
      y: 12 + seeded(index + 17) * 36,
      width: 172 + Math.round(seeded(index + 23) * 88),
      driftX: -22 + seeded(index + 29) * 44,
      driftY: -10 + seeded(index + 31) * 20,
      rotation: -12 + seeded(index + 37) * 24,
      delay: seeded(index + 43) * 0.7,
      targetStage: index % STAGES.length,
      layer,
    };
  });

const readSessionFlag = (key: string): boolean => {
  try {
    return window.sessionStorage.getItem(key) === "1";
  } catch {
    return false;
  }
};

const writeSessionFlag = (key: string): void => {
  try {
    window.sessionStorage.setItem(key, "1");
  } catch {
    // no-op: storage can be blocked in strict privacy mode
  }
};

const HeroIntro: React.FC = () => {
  const reduceMotion =
    useReducedMotion() ||
    (typeof document !== "undefined" && document.documentElement.classList.contains("motion-reduced"));

  const [phase, setPhase] = useState<Phase>("boot");
  const [quoteVisible, setQuoteVisible] = useState(false);
  const [quoteDropped, setQuoteDropped] = useState(false);
  const [showSkip, setShowSkip] = useState(false);
  const [closed, setClosed] = useState(() =>
    typeof window === "undefined" ? false : readSessionFlag("hero_intro_seen"),
  );
  const [isExiting, setIsExiting] = useState(false);
  const [scrollUnlocked, setScrollUnlocked] = useState(false);
  const [activeStage, setActiveStage] = useState(-1);
  const [hoveredStage, setHoveredStage] = useState<number | null>(null);

  const shellRef = useRef<HTMLDivElement | null>(null);
  const timersRef = useRef<number[]>([]);
  const runningRef = useRef(true);
  const scrolledRef = useRef(false);

  const updateCaptureGlow = useCallback((x: number, y: number) => {
    const shellNode = shellRef.current;
    if (!shellNode) return;

    const clampedX = Math.max(0, Math.min(100, x));
    const clampedY = Math.max(58, Math.min(100, y));
    shellNode.style.setProperty("--capture-x", `${clampedX.toFixed(2)}%`);
    shellNode.style.setProperty("--capture-y", `${clampedY.toFixed(2)}%`);
  }, []);

  const tickets = useMemo(() => {
    if (typeof window !== "undefined" && window.innerWidth <= 820) {
      return createTickets(16);
    }
    return createTickets(26);
  }, []);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const sleep = useCallback((ms: number) => {
    return new Promise<void>((resolve) => {
      const id = window.setTimeout(() => {
        timersRef.current = timersRef.current.filter((timerId) => timerId !== id);
        resolve();
      }, ms);
      timersRef.current.push(id);
    });
  }, []);

  const scrollToMain = useCallback((smooth: boolean) => {
    if (scrolledRef.current) return;
    const target = document.querySelector<HTMLElement>("#main-content");
    if (!target) return;

    scrolledRef.current = true;
    const top = Math.max(target.offsetTop - 16, 0);
    window.scrollTo({ top, behavior: smooth ? "smooth" : "auto" });
  }, []);

  const finishIntro = useCallback(
    async (smooth: boolean) => {
      if (isExiting || closed) return;
      setPhase("calm");
      setActiveStage(4);
      writeSessionFlag("hero_intro_seen");
      await sleep(320);
      if (!runningRef.current) return;
      setScrollUnlocked(true);
      setIsExiting(true);
      await sleep(70);
      if (!runningRef.current) return;
      scrollToMain(smooth);
      await sleep(smooth ? 880 : 520);
      if (!runningRef.current) return;
      setClosed(true);
    },
    [closed, isExiting, scrollToMain, sleep],
  );

  const onSkip = useCallback(() => {
    clearTimers();
    writeSessionFlag("hero_intro_seen");
    void finishIntro(true);
  }, [clearTimers, finishIntro]);

  useEffect(() => {
    if (closed || scrollUnlocked) {
      document.body.classList.remove("hero-intro-lock");
      return undefined;
    }
    document.body.classList.add("hero-intro-lock");
    return () => {
      document.body.classList.remove("hero-intro-lock");
    };
  }, [closed, scrollUnlocked]);

  useEffect(() => {
    if (closed) return undefined;
    runningRef.current = true;

    const skipTimer = window.setTimeout(() => setShowSkip(true), 1250);
    timersRef.current.push(skipTimer);

    const failSafe = window.setTimeout(() => {
      if (!closed) {
        void finishIntro(false);
      }
    }, 12000);
    timersRef.current.push(failSafe);

    const run = async () => {
      setPhase("boot");
      await sleep(320);
      if (!runningRef.current) return;
      setQuoteVisible(true);
      setPhase("quote");

      await sleep(reduceMotion ? 360 : 760);
      if (!runningRef.current) return;
      setQuoteDropped(true);
      setPhase("chaos");

      await sleep(reduceMotion ? 540 : 1250);
      if (!runningRef.current) return;
      setPhase("capture");

      await sleep(reduceMotion ? 480 : 820);
      if (!runningRef.current) return;
      setPhase("route");
      setActiveStage(0);

      for (let i = 1; i < STAGES.length; i += 1) {
        await sleep(reduceMotion ? 140 : 260);
        if (!runningRef.current) return;
        setActiveStage(i);
      }

      await sleep(reduceMotion ? 360 : 820);
      if (!runningRef.current) return;
      await finishIntro(true);
    };

    void run();

    return () => {
      runningRef.current = false;
      clearTimers();
    };
  }, [clearTimers, closed, finishIntro, reduceMotion, sleep]);
  useEffect(() => {
    updateCaptureGlow(50, 78);
  }, [updateCaptureGlow]);

  const status =
    phase === "boot" || phase === "quote"
      ? "Booting"
      : phase === "chaos"
        ? "Unstructured inputs"
        : phase === "capture"
          ? "Capturing"
          : phase === "route"
            ? "Routing + validation"
            : "Stable system";

  const queue = phase === "chaos" ? 26 : phase === "capture" ? 17 : phase === "route" ? 7 : 0;
  const routed = phase === "route" ? 19 + Math.max(activeStage, 0) : phase === "calm" ? 26 : 0;
  const flow = phase === "chaos" ? 24 : phase === "capture" ? 52 : phase === "route" ? 60 + (activeStage + 1) * 8 : 100;
  const flowSpring = useSpring(flow, reduceMotion
    ? { stiffness: 360, damping: 52, mass: 0.8 }
    : { stiffness: 220, damping: 30, mass: 0.64 });
  const flowScale = useTransform(flowSpring, (value) => Math.max(0, Math.min(1, value / 100)));

  useEffect(() => {
    flowSpring.set(flow);
  }, [flow, flowSpring]);

  if (closed) return null;

  return (
    <section
      className={`hero-intro hero-intro--${phase} ${isExiting ? "is-exiting" : ""}`.trim()}
      aria-label="Workflow intro animation"
    >
      <div className="hero-intro__backdrop" />

      <motion.div
        className="hero-intro__quote-layer"
        initial={false}
        animate={quoteDropped ? { y: "112%", rotateX: 8, opacity: 0.96 } : { y: "0%", rotateX: 0, opacity: 1 }}
        transition={{ duration: 0.72, ease: [0.5, 0, 0.88, 0.25] }}
      >
        <AnimatePresence>
          {quoteVisible ? (
            <motion.p
              className="hero-intro__quote"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8, ease: EASE }}
            >
              {QUOTE}
            </motion.p>
          ) : null}
        </AnimatePresence>
      </motion.div>

      <motion.div
        className="hero-intro__scene"
        initial={false}
        animate={{
          opacity: quoteDropped ? (isExiting ? 0 : 1) : 0,
          y: isExiting ? 20 : 0,
          scale: isExiting ? 0.995 : 1,
          filter: isExiting ? "blur(2px)" : "blur(0px)",
        }}
        transition={{ duration: isExiting ? 0.72 : 0.52, ease: EASE }}
      >
        <div
          ref={shellRef}
          className="hero-intro__shell"
          onPointerMove={(event) => {
            const box = (event.currentTarget as HTMLDivElement).getBoundingClientRect();
            const x = ((event.clientX - box.left) / box.width) * 100;
            const y = ((event.clientY - box.top) / box.height) * 100;
            updateCaptureGlow(x, y);
          }}
        >
          <header className="hero-intro__header">
            <div>
              <p className="hero-intro__eyebrow">Chaos to calm workflow</p>
              <h1 className="hero-intro__name">DAEEN FAHIM</h1>
              <p className="hero-intro__role">Business Workflow Automation Builder</p>
            </div>
            <aside className="hero-intro__telemetry" aria-live="polite">
              <p className="hero-intro__telemetry-label">System status</p>
              <p className="hero-intro__telemetry-status">{status}</p>
              <div className="hero-intro__telemetry-grid">
                <div>
                  <span>Queue</span>
                  <strong>{String(queue).padStart(2, "0")}</strong>
                </div>
                <div>
                  <span>Routed</span>
                  <strong>{String(routed).padStart(2, "0")}</strong>
                </div>
                <div>
                  <span>Flow</span>
                  <strong>{flow}%</strong>
                </div>
              </div>
            </aside>
          </header>

          <div
            className="hero-intro__arena"
            onClick={() => {
              if (phase === "chaos") setPhase("capture");
            }}
          >
            <div className="hero-intro__arena-grid" />
            <div className="hero-intro__rail" />
            <div className="hero-intro__capture-glow" />

            <div className="hero-intro__tickets">
              {tickets.map((ticket) => {
                const routeX = STAGE_X[ticket.targetStage];
                const captureX = 50 + (ticket.targetStage - 2) * 8;
                const targetX = phase === "capture" ? captureX : routeX;
                const targetY = phase === "capture" ? 62 - ticket.layer * 4.4 : 78 - ticket.layer * 5;
                const resolved = phase === "chaos" ? 0 : phase === "capture" ? 0.38 : 1;
                const isChaos = phase === "chaos";
                const isCapture = phase === "capture" || phase === "route" || phase === "calm";

                return (
                  <motion.article
                    key={ticket.id}
                    className={`hero-intro__ticket ${phase !== "chaos" ? "is-organizing" : ""}`.trim()}
                    style={
                      {
                        width: `${ticket.width}px`,
                        left: `${ticket.x}%`,
                        top: `${ticket.y}%`,
                        "--resolved": String(resolved),
                      } as React.CSSProperties
                    }
                    initial={{ opacity: 0, y: -180, x: 0, rotate: ticket.rotation, scale: 0.9 }}
                    animate={
                      !quoteDropped
                        ? { opacity: 0, y: -180, x: 0 }
                        : isChaos
                          ? {
                              opacity: ticket.layer < 2 ? 1 : 0.9,
                              y: [-180, 0, ticket.driftY, 0],
                              x: [0, ticket.driftX, -ticket.driftX * 0.45, 0],
                              rotate: [ticket.rotation, ticket.rotation * 0.4, ticket.rotation * 0.6],
                              scale: [0.9, 1, 1.02, 1],
                            }
                          : isCapture
                            ? {
                                opacity: phase === "calm" ? (ticket.layer <= 1 ? 0.9 : 0.1) : 0.96,
                                left: `${targetX}%`,
                                top: `${targetY}%`,
                                x: 0,
                                y: 0,
                                rotate: 0,
                                scale: phase === "capture" ? 0.94 : 0.9,
                              }
                            : { opacity: 0.95 }
                    }
                    transition={
                      isChaos
                        ? {
                            delay: ticket.delay,
                            duration: 4.8 + (ticket.id % 5) * 0.35,
                            repeat: Infinity,
                            repeatType: "mirror",
                            ease: "easeInOut",
                          }
                        : {
                            delay: ticket.targetStage * 0.055 + ticket.layer * 0.045,
                            type: "spring",
                            stiffness: phase === "capture" ? 96 : 130,
                            damping: phase === "capture" ? 18 : 22,
                            mass: 0.9,
                          }
                    }
                  >
                    <p className="hero-intro__ticket-manual">{ticket.label}</p>
                    <span className="hero-intro__ticket-resolved">
                      {STAGES[ticket.targetStage].title} · Ticket #{2300 + ticket.id}
                    </span>
                  </motion.article>
                );
              })}
            </div>
          </div>

          <div className="hero-intro__pipeline">
            {STAGES.map((stage, index) => (
              <motion.button
                type="button"
                key={stage.id}
                className={`hero-intro__stage ${activeStage >= index ? "is-active" : ""}`.trim()}
                onMouseEnter={() => setHoveredStage(index)}
                onMouseLeave={() => setHoveredStage((v) => (v === index ? null : v))}
                whileHover={{ y: -2, scale: 1.02 }}
                whileTap={{ scale: 0.99 }}
              >
                <p className="hero-intro__stage-kicker">Stage {index + 1}</p>
                <h3>{stage.title}</h3>
                <p className="hero-intro__stage-subtitle">{stage.subtitle}</p>
                {hoveredStage === index ? <span className="hero-intro__stage-tip">{stage.tooltip}</span> : null}
              </motion.button>
            ))}
          </div>

          <div className="hero-intro__footer">
            <div className="hero-intro__progress-track" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={flow}>
              <motion.span style={{ scaleX: flowScale }} />
            </div>
            <p className="hero-intro__outcome">
              {phase === "calm" ? "Chaos in. Clarity out." : "Chaotic manual work is being organized into one reliable automation flow."}
            </p>
          </div>
        </div>
      </motion.div>

      <AnimatePresence>
        {showSkip && phase !== "calm" && !isExiting ? (
          <motion.button
            type="button"
            className="hero-intro__skip"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            onClick={onSkip}
          >
            Skip intro
          </motion.button>
        ) : null}
      </AnimatePresence>
    </section>
  );
};

export default HeroIntro;
