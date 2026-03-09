import { motion } from "framer-motion";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { impact } from "../data/content";
import { WORKFLOW_STAGES, WORKFLOW_TOKEN_LABELS } from "../data/workflowCinemaConfig";
import useInViewOnce from "../hooks/useInViewOnce";
import useReducedMotionPreference from "../hooks/useReducedMotionPreference";
import "./WorkflowCinemaSection.css";

const STAGE_WINDOWS = [
  [0.55, 0.66],
  [0.64, 0.75],
  [0.73, 0.84],
  [0.82, 0.94],
];

const TRACE_WINDOWS = [
  [0.59, 0.69],
  [0.68, 0.79],
  [0.77, 0.9],
];

const PIPELINE_ANCHORS = [12, 37, 62, 87];
const CLEAN_SEQUENCE_DURATION_MS = 3800;
const CINEMATIC_SEQUENCE_DURATION_MS = 4600;

function clamp(value, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value));
}

function lerp(start, end, amount) {
  return start + (end - start) * amount;
}

function segment(progress, start, end) {
  return clamp((progress - start) / (end - start));
}

function easeOutCubic(value) {
  return 1 - (1 - value) ** 3;
}

function easeInOutCubic(value) {
  return value < 0.5 ? 4 * value ** 3 : 1 - ((-2 * value + 2) ** 3) / 2;
}

function remapTimeline(raw, mode) {
  if (mode === "clean") return raw;

  if (raw <= 0.35) {
    return lerp(0, 0.3, easeInOutCubic(segment(raw, 0, 0.35)));
  }

  if (raw <= 0.6) {
    return lerp(0.3, 0.54, easeInOutCubic(segment(raw, 0.35, 0.6)));
  }

  return lerp(0.54, 1, easeInOutCubic(segment(raw, 0.6, 1)));
}

function pseudoRandom(seed) {
  const value = Math.sin((seed + 1) * 94.173) * 43758.5453;
  return value - Math.floor(value);
}

function buildWorkloadTokens(count, mode) {
  return Array.from({ length: count }, (_, index) => {
    const laneIndex = index % PIPELINE_ANCHORS.length;
    const row = Math.floor(index / PIPELINE_ANCHORS.length);
    const modeScale = mode === "clean" ? 0.78 : 1;

    const spawnX = 7 + pseudoRandom(index + 8) * 86;
    const spawnY = -24 - pseudoRandom(index + 11) * 38;
    const chaosX = 10 + pseudoRandom(index + 14) * 80;
    const chaosY = 19 + pseudoRandom(index + 18) * 35 + row * 1.8;
    const targetX = PIPELINE_ANCHORS[laneIndex] + (pseudoRandom(index + 23) - 0.5) * 4;
    const targetY = 72 + row * 6.3;

    const fallStart = 0.06 + index * (mode === "clean" ? 0.014 : 0.0175);
    const fallEnd = Math.min(0.46, fallStart + 0.16 + pseudoRandom(index + 26) * 0.08);
    const captureStart = 0.53 + laneIndex * 0.045 + row * 0.026;
    const captureEnd = Math.min(0.95, captureStart + 0.16 + pseudoRandom(index + 29) * 0.08);

    const width = 124 + Math.round(pseudoRandom(index + 35) * 82 * modeScale);

    return {
      id: `wf-token-${index}`,
      label: WORKFLOW_TOKEN_LABELS[index % WORKFLOW_TOKEN_LABELS.length],
      ticket: `Ticket #${2300 + index}`,
      laneIndex,
      row,
      width,
      seed: pseudoRandom(index + 43),
      spawnX,
      spawnY,
      chaosX,
      chaosY,
      targetX,
      targetY,
      fallStart,
      fallEnd,
      captureStart,
      captureEnd,
      rotation: -15 + pseudoRandom(index + 51) * 30,
      scale: 0.86 + pseudoRandom(index + 56) * 0.19,
    };
  });
}

function getTokenCount(width, mode) {
  if (width <= 700) return mode === "clean" ? 4 : 5;
  if (width <= 1024) return mode === "clean" ? 6 : 8;
  return mode === "clean" ? 8 : 10;
}

function getStatusLabel(progress) {
  if (progress < 0.18) return "UNSTRUCTURED INPUTS";
  if (progress < 0.52) return "QUEUE BUILDING";
  if (progress < 0.69) return "CAPTURING";
  if (progress < 0.82) return "ROUTING";
  if (progress < 0.94) return "LOGGING";
  return "STABLE";
}

function getProgressLabel(progress) {
  if (progress < 0.4) return "Detecting inputs";
  if (progress < 0.57) return "Capturing requests";
  if (progress < 0.74) return "Applying routing logic";
  if (progress < 0.9) return "Logging + follow-up";
  if (progress < 0.99) return "Stabilizing workflow";
  return "Stable system";
}

function getProgressFill(progress) {
  if (progress < 0.38) {
    return lerp(0, 15, easeOutCubic(segment(progress, 0, 0.38)));
  }

  if (progress < 0.56) {
    return lerp(15, 40, easeInOutCubic(segment(progress, 0.38, 0.56)));
  }

  if (progress < 0.74) {
    return lerp(40, 65, easeInOutCubic(segment(progress, 0.56, 0.74)));
  }

  if (progress < 0.9) {
    return lerp(65, 85, easeInOutCubic(segment(progress, 0.74, 0.9)));
  }

  return lerp(85, 100, easeInOutCubic(segment(progress, 0.9, 1)));
}

export default function WorkflowCinemaSection({ mode = "cinematic" }) {
  const safeMode = mode === "clean" ? "clean" : "cinematic";
  const reducedMotion = useReducedMotionPreference();
  const sectionRef = useRef(null);
  const tokenLayerRef = useRef(null);
  const frameMetaRef = useRef({ previousProgress: -1 });
  const inView = useInViewOnce(sectionRef, { threshold: 0.42, mobileThreshold: 0.28 });

  const [viewportWidth, setViewportWidth] = useState(() =>
    typeof window === "undefined" ? 1280 : window.innerWidth,
  );
  const [tokenLayerSize, setTokenLayerSize] = useState({ width: 0, height: 0 });
  const [timelineProgress, setTimelineProgress] = useState(0);
  const [hoveredStage, setHoveredStage] = useState(null);
  const [pinnedStage, setPinnedStage] = useState(null);

  useEffect(() => {
    const onResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useLayoutEffect(() => {
    const node = tokenLayerRef.current;
    if (!node || typeof ResizeObserver === "undefined") return undefined;

    const commitSize = (width, height) => {
      setTokenLayerSize((previous) => {
        if (Math.abs(previous.width - width) < 0.5 && Math.abs(previous.height - height) < 0.5) {
          return previous;
        }
        return { width, height };
      });
    };

    const readSize = () => {
      const rect = node.getBoundingClientRect();
      commitSize(rect.width, rect.height);
    };

    readSize();

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      commitSize(entry.contentRect.width, entry.contentRect.height);
    });

    observer.observe(node);

    return () => {
      observer.disconnect();
    };
  }, []);

  const tokenCount = getTokenCount(viewportWidth, safeMode);

  const tokens = useMemo(() => buildWorkloadTokens(tokenCount, safeMode), [tokenCount, safeMode]);

  useEffect(() => {
    if (!inView) return undefined;

    if (reducedMotion) {
      return undefined;
    }

    let frameId = 0;
    const sequenceDuration = safeMode === "clean" ? CLEAN_SEQUENCE_DURATION_MS : CINEMATIC_SEQUENCE_DURATION_MS;
    const start = performance.now();
    frameMetaRef.current.previousProgress = -1;

    const tick = (time) => {
      const elapsed = time - start;
      const rawProgress = clamp(elapsed / sequenceDuration);
      const nextProgress = remapTimeline(rawProgress, safeMode);
      if (nextProgress !== frameMetaRef.current.previousProgress) {
        frameMetaRef.current.previousProgress = nextProgress;
        setTimelineProgress(nextProgress);
      }

      if (elapsed < sequenceDuration) {
        frameId = window.requestAnimationFrame(tick);
      } else {
        setTimelineProgress(1);
      }
    };

    frameId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(frameId);
    };
  }, [inView, reducedMotion, safeMode]);

  const progress = reducedMotion ? 1 : timelineProgress;

  const stageLevels = STAGE_WINDOWS.map(([start, end]) =>
    easeInOutCubic(segment(progress, start, end)),
  );

  const traceLevels = TRACE_WINDOWS.map(([start, end]) =>
    easeInOutCubic(segment(progress, start, end)),
  );
  const motionScale = safeMode === "clean" ? 0.66 : 1;

  const progressFill = getProgressFill(progress);
  const progressValue = Math.round(progressFill);
  const progressLabel = getProgressLabel(progress);
  const statusLabel = getStatusLabel(progress);

  const queuePeak = tokenCount + (safeMode === "clean" ? 2 : 4);
  const queueValue =
    progress < 0.48
      ? Math.max(2, Math.round(lerp(2, queuePeak, easeOutCubic(segment(progress, 0.06, 0.48)))))
      : Math.max(0, Math.round(lerp(queuePeak, 0, easeInOutCubic(segment(progress, 0.48, 1)))));

  const routedValue = Math.round(lerp(0, tokenCount, easeInOutCubic(segment(progress, 0.56, 1))));
  const latencyValue = Math.round(lerp(420, 180, easeInOutCubic(segment(progress, 0.52, 1))));

  let phaseClass = "phase-chaos";
  if (progress >= 0.95) {
    phaseClass = "phase-stable";
  } else if (progress >= 0.82) {
    phaseClass = "phase-resolve";
  } else if (progress >= 0.56) {
    phaseClass = "phase-capture";
  } else if (progress >= 0.46) {
    phaseClass = "phase-activation";
  }

  const healthLabel =
    progress < 0.46 ? "WARN" : progress < 0.92 ? "ACTIVE" : "STABLE";

  const statusToneClass =
    progress < 0.52 ? "is-warn" : progress >= 0.95 ? "is-stable" : "is-active";

  const focusedStage = hoveredStage ?? pinnedStage;

  return (
    <section
      ref={sectionRef}
      id="impact"
      className={`section wf-cinema-static ${phaseClass} ${safeMode === "clean" ? "wf-cinema-static--clean" : ""} ${
        inView ? "is-booted" : ""
      } ${reducedMotion ? "is-reduced" : ""}`.trim()}
      aria-labelledby="workflow-cinema-title"
    >
      <motion.div
        className="wf-cinema-static__module"
        role="region"
        aria-label="Chaos to calm workflow module"
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.22 }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="wf-cinema-static__frame">
          <header className="wf-cinema-static__top-band">
            <div className="wf-cinema-static__copy">
              <p className="wf-cinema-static__eyebrow">Chaos to calm workflow</p>
              <h2 id="workflow-cinema-title" className="wf-cinema-static__title">
                How heavy operations get lighter
              </h2>
              <p className="wf-cinema-static__support">{impact.intro}</p>
            </div>

            <aside className="wf-cinema-static__telemetry" aria-label="System telemetry">
              <p className="wf-cinema-static__telemetry-kicker">System Status</p>
              <p className={`wf-cinema-static__telemetry-status ${statusToneClass}`.trim()}>{statusLabel}</p>

              <dl className="wf-cinema-static__telemetry-grid">
                <div>
                  <dt>Queue</dt>
                  <dd>{String(queueValue).padStart(2, "0")}</dd>
                </div>
                <div>
                  <dt>Routed</dt>
                  <dd>{String(routedValue).padStart(2, "0")}</dd>
                </div>
                <div>
                  <dt>Latency</dt>
                  <dd>{latencyValue}ms</dd>
                </div>
                <div>
                  <dt>Health</dt>
                  <dd>{healthLabel}</dd>
                </div>
              </dl>
            </aside>
          </header>

          <div className="wf-cinema-static__chaos-field" aria-label="Workflow chaos field">
            <div className="wf-cinema-static__grid" />
            <div className="wf-cinema-static__field-atmosphere" />
            <div className="wf-cinema-static__capture-lane" />
            <div className="wf-cinema-static__capture-lane wf-cinema-static__capture-lane--secondary" />

            <div className="wf-cinema-static__field-summary">
              <p>
                <span>Manual sources</span>
                Email, WhatsApp, Sheets, Slack
              </p>
              <p>
                <span>Capture objective</span>
                One intake lane before structured routing
              </p>
            </div>

            <div ref={tokenLayerRef} className="wf-cinema-static__token-layer" aria-hidden="true">
              {tokens.map((token) => {
                const fallProgress = easeOutCubic(segment(progress, token.fallStart, token.fallEnd));
                const captureProgress = easeInOutCubic(segment(progress, token.captureStart, token.captureEnd));
                const settleProgress = easeInOutCubic(segment(progress, token.captureEnd, 1));

                let x = token.spawnX;
                let y = token.spawnY;
                let opacity = 0;
                let scale = token.scale;
                let rotation = token.rotation;
                let resolved = 0;

                if (reducedMotion) {
                  x = token.targetX;
                  y = token.targetY;
                  opacity = token.row === 0 ? 0.9 : 0.22;
                  scale = 0.88;
                  rotation = 0;
                  resolved = 1;
                } else if (progress >= token.fallStart && progress < token.fallEnd) {
                  x = lerp(token.spawnX, token.chaosX, fallProgress);
                  y = lerp(token.spawnY, token.chaosY, fallProgress);
                  opacity = lerp(0.07, 0.96, fallProgress);
                  scale = lerp(token.scale * 0.96, token.scale, fallProgress * motionScale);
                  rotation = lerp(token.rotation * motionScale, token.rotation * 0.28, fallProgress);
                } else if (progress >= token.fallEnd && progress < token.captureStart) {
                  const driftX = Math.sin(progress * 28 + token.seed * 10) * (1.2 + token.row * 0.28) * motionScale;
                  const driftY = Math.cos(progress * 24 + token.seed * 9) * (0.9 + token.row * 0.15) * motionScale;
                  x = token.chaosX + driftX;
                  y = token.chaosY + driftY;
                  opacity = 0.95;
                  scale = token.scale;
                  rotation = token.rotation * 0.2 * motionScale;
                } else if (progress >= token.captureStart && progress < token.captureEnd) {
                  x = lerp(token.chaosX, token.targetX, captureProgress);
                  y = lerp(token.chaosY, token.targetY, captureProgress);
                  opacity = 0.98;
                  scale = lerp(token.scale, 0.88, captureProgress);
                  rotation = lerp(token.rotation * 0.2, 0, captureProgress);
                  resolved = segment(captureProgress, 0.35, 1);
                } else if (progress >= token.captureEnd) {
                  x = token.targetX + Math.sin((progress + token.seed) * 15) * (0.4 * (1 - settleProgress)) * motionScale;
                  y = token.targetY - settleProgress * (token.row === 0 ? 1.3 : 0.65) * motionScale;
                  opacity =
                    token.row === 0
                      ? lerp(0.92, 0.78, settleProgress)
                      : lerp(0.88, 0.12, segment(progress, 0.84, 1));
                  scale = 0.88;
                  rotation = 0;
                  resolved = 1;
                }

                const hasMeasuredLayer = tokenLayerSize.width > 0 && tokenLayerSize.height > 0;
                const xPx = (x / 100) * tokenLayerSize.width;
                const yPx = (y / 100) * tokenLayerSize.height;

                return (
                  <button
                    type="button"
                    key={token.id}
                    className="wf-cinema-static__token"
                    style={{
                      left: hasMeasuredLayer ? "0px" : `${x.toFixed(3)}%`,
                      top: hasMeasuredLayer ? "0px" : `${y.toFixed(3)}%`,
                      "--token-x": `${xPx.toFixed(2)}px`,
                      "--token-y": `${yPx.toFixed(2)}px`,
                      width: `${token.width}px`,
                      "--token-opacity": opacity.toFixed(3),
                      "--token-scale": scale.toFixed(3),
                      "--token-rotation": `${rotation.toFixed(2)}deg`,
                      "--token-resolved": resolved.toFixed(3),
                    }}
                    tabIndex={-1}
                  >
                    <span className="wf-cinema-static__token-manual">{token.label}</span>
                    <span className="wf-cinema-static__token-resolved">
                      {WORKFLOW_STAGES[token.laneIndex].title} | {token.ticket}
                    </span>
                  </button>
                );
              })}
            </div>

            <p className="wf-cinema-static__field-caption">
              {progress < 0.48
                ? "Workload enters chaotically across tools before the system captures it."
                : "Requests are pulled into one operating lane and routed with clear logic."}
            </p>
          </div>

          <div className="wf-cinema-static__machine" aria-label="Unified pipeline chassis">
            <div className="wf-cinema-static__chassis">
              <div className="wf-cinema-static__trace-grid" aria-hidden="true">
                {traceLevels.map((level, index) => (
                  <span
                    key={`trace-${index}`}
                    className={`wf-cinema-static__trace ${level > 0.04 ? "is-active" : ""}`.trim()}
                    style={{ "--trace-level": level.toFixed(3) }}
                  >
                    <i className="wf-cinema-static__trace-dot" />
                  </span>
                ))}
              </div>

              <div className="wf-cinema-static__stages">
                {WORKFLOW_STAGES.map((stage, index) => {
                  const level = stageLevels[index];
                  const isActive = level > 0.56;
                  const showHint = focusedStage === index;

                  return (
                    <button
                      type="button"
                      className={`wf-cinema-static__stage ${isActive ? "is-active" : ""}`.trim()}
                      key={stage.key}
                      style={{ "--stage-level": level.toFixed(3) }}
                      onMouseEnter={() => setHoveredStage(index)}
                      onMouseLeave={() => setHoveredStage(null)}
                      onFocus={() => setHoveredStage(index)}
                      onBlur={() => setHoveredStage(null)}
                      onClick={() => setPinnedStage((prev) => (prev === index ? null : index))}
                    >
                      <span className="wf-cinema-static__stage-light" aria-hidden="true" />
                      <p className="wf-cinema-static__stage-tech">{stage.technicalLabel}</p>
                      <h3 className="wf-cinema-static__stage-title">{stage.title}</h3>
                      <p className="wf-cinema-static__stage-caption">{stage.caption}</p>
                      <span className="wf-cinema-static__stage-line" aria-hidden="true" />
                      <span className={`wf-cinema-static__stage-tooltip ${showHint ? "is-visible" : ""}`.trim()}>
                        {stage.tooltip}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="wf-cinema-static__progress" aria-label="Pipeline progress rail">
                <p className="wf-cinema-static__progress-label">{progressLabel}</p>
                <div
                    className={`wf-cinema-static__progress-track ${
                      progress < 1 && !reducedMotion ? "is-running" : ""
                    }`.trim()}
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={progressValue}
                    aria-valuetext={progressLabel}
                  >
                    <span style={{ "--progress-scale": (progressFill / 100).toFixed(4) }} />
                  </div>
                <p className="wf-cinema-static__progress-value">{progressValue}%</p>
              </div>
            </div>
          </div>

          <p className="wf-cinema-static__caption">Chaotic manual work becomes a dependable system.</p>
        </div>
      </motion.div>
    </section>
  );
}
