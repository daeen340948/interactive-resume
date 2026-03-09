import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { heroWorkflowVisual } from "../data/content";
import useInViewOnce from "../hooks/useInViewOnce";
import useReducedMotionPreference from "../hooks/useReducedMotionPreference";
import "./ChaosWorkflowPanel.css";

const SEQUENCE_DURATION_MS = 4200;
const STAGE_WINDOWS = [
  [0.56, 0.68],
  [0.64, 0.76],
  [0.74, 0.86],
  [0.84, 0.96],
];
const LANE_ANCHORS = [13, 37, 62, 86];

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

function pseudoRandom(seed) {
  const value = Math.sin((seed + 1) * 94.173) * 43758.5453;
  return value - Math.floor(value);
}

function buildChaosPills(count) {
  return Array.from({ length: count }, (_, index) => {
    const laneIndex = index % LANE_ANCHORS.length;
    const row = Math.floor(index / LANE_ANCHORS.length);
    const task = heroWorkflowVisual.chaosCards[index % heroWorkflowVisual.chaosCards.length];
    const ticket = `Ticket #${2400 + index}`;
    const seed = pseudoRandom(index + 3);
    const spawnX = 8 + pseudoRandom(index + 6) * 84;
    const spawnY = -38 - pseudoRandom(index + 8) * 40;
    const chaosX = 10 + pseudoRandom(index + 12) * 78;
    const chaosY = 20 + pseudoRandom(index + 17) * 24 + row * 2;
    const targetX = LANE_ANCHORS[laneIndex] + (pseudoRandom(index + 28) - 0.5) * 3.2;
    const targetY = 56 + row * 7.4;
    const fallStart = 0.07 + index * 0.018;
    const fallEnd = Math.min(0.46, fallStart + 0.16 + pseudoRandom(index + 33) * 0.08);
    const captureStart = 0.52 + laneIndex * 0.046 + row * 0.026;
    const captureEnd = Math.min(0.9, captureStart + 0.18 + pseudoRandom(index + 36) * 0.07);
    const rotation = -14 + pseudoRandom(index + 40) * 28;
    const scale = 0.86 + pseudoRandom(index + 43) * 0.2;
    const width = 132 + Math.round(pseudoRandom(index + 47) * 78);

    return {
      id: `chaos-pill-${index}`,
      task,
      ticket,
      laneIndex,
      row,
      seed,
      width,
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
      rotation,
      scale,
    };
  });
}

export default function ChaosWorkflowPanel() {
  const panelRef = useRef(null);
  const tokenLayerRef = useRef(null);
  const frameMetaRef = useRef({ previousProgress: -1 });
  const inView = useInViewOnce(panelRef, { threshold: 0.62, mobileThreshold: 0.42 });
  const reducedMotion = useReducedMotionPreference();
  const [viewportWidth, setViewportWidth] = useState(() =>
    typeof window === "undefined" ? 1280 : window.innerWidth,
  );
  const [tokenLayerSize, setTokenLayerSize] = useState({ width: 0, height: 0 });
  const [progress, setProgress] = useState(0);
  const [hasCompleted, setHasCompleted] = useState(false);
  const [hoveredStage, setHoveredStage] = useState(null);
  const [pinnedStage, setPinnedStage] = useState(null);
  const booted = inView;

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

  const pillCount = viewportWidth <= 780 ? 5 : 9;
  const pills = useMemo(() => buildChaosPills(pillCount), [pillCount]);

  useEffect(() => {
    if (!booted) return undefined;
    if (reducedMotion) return undefined;
    if (hasCompleted) return undefined;

    let frameId = 0;
    const start = performance.now();
    frameMetaRef.current.previousProgress = -1;

    const tick = (time) => {
      const elapsed = time - start;
      const nextProgress = clamp(elapsed / SEQUENCE_DURATION_MS);
      if (nextProgress !== frameMetaRef.current.previousProgress) {
        frameMetaRef.current.previousProgress = nextProgress;
        setProgress(nextProgress);
      }

      if (nextProgress < 1) {
        frameId = window.requestAnimationFrame(tick);
      } else {
        setProgress(1);
        setHasCompleted(true);
      }
    };

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [booted, reducedMotion, hasCompleted]);

  const timelineProgress = reducedMotion ? 1 : progress;

  const stageLevels = STAGE_WINDOWS.map(([start, end]) =>
    easeInOutCubic(segment(timelineProgress, start, end)),
  );

  const progressFill = (() => {
    if (timelineProgress < 0.16) return lerp(0, 16, easeOutCubic(segment(timelineProgress, 0, 0.16)));
    if (timelineProgress < 0.5) return lerp(16, 24, easeInOutCubic(segment(timelineProgress, 0.16, 0.5)));
    if (timelineProgress < 0.72) return lerp(24, 57, easeInOutCubic(segment(timelineProgress, 0.5, 0.72)));
    if (timelineProgress < 0.9) return lerp(57, 88, easeInOutCubic(segment(timelineProgress, 0.72, 0.9)));
    return lerp(88, 100, easeInOutCubic(segment(timelineProgress, 0.9, 1)));
  })();
  const progressValue = Math.round(progressFill);

  const queueValue =
    timelineProgress < 0.48
      ? Math.max(2, Math.round(lerp(2, pillCount + 3, easeOutCubic(segment(timelineProgress, 0.05, 0.48)))))
      : Math.max(0, Math.round(lerp(pillCount + 3, 0, easeInOutCubic(segment(timelineProgress, 0.48, 1)))));

  const completedValue = Math.round(lerp(0, pillCount, easeInOutCubic(segment(timelineProgress, 0.56, 1))));

  const statusLabel =
    timelineProgress < 0.14
      ? "Waiting for load"
      : timelineProgress < 0.46
        ? "Manual load rising"
        : timelineProgress < 0.56
          ? "System field activating"
          : timelineProgress < 0.86
            ? "Capturing + routing"
            : "Stable automation flow";

  const phaseClass =
    timelineProgress < 0.48
      ? "phase-chaos"
      : timelineProgress < 0.58
        ? "phase-activation"
        : timelineProgress < 0.92
          ? "phase-routing"
          : "phase-stable";

  const runnerProgress = easeInOutCubic(segment(timelineProgress, 0.56, 0.97));
  const focusedStage = hoveredStage ?? pinnedStage;

  return (
    <aside
      ref={panelRef}
      className={`hero-workflow glass-panel ${booted ? "is-booted" : ""} ${
        reducedMotion ? "is-reduced" : ""
      } ${phaseClass}`.trim()}
      aria-label="Workflow transformation visual"
    >
      <p className="hero-workflow__eyebrow">Chaos to calm workflow</p>
      <h3 className="hero-workflow__title">How heavy operations get lighter</h3>

      <div className="hero-workflow__scene">
        <div className="hero-workflow__chaos-zone" aria-hidden="true" />

        <div className="hero-workflow__status" aria-live="polite">
          <p className="hero-workflow__status-label">{statusLabel}</p>
          <div className="hero-workflow__status-metrics">
            <span>Queue {String(queueValue).padStart(2, "0")}</span>
            <span>Done {String(completedValue).padStart(2, "0")}</span>
            <span>{progressValue}%</span>
          </div>
        </div>

        <div ref={tokenLayerRef} className="hero-workflow__token-layer" aria-hidden="true">
          {pills.map((pill) => {
            const fallProgress = easeOutCubic(segment(timelineProgress, pill.fallStart, pill.fallEnd));
            const captureProgress = easeInOutCubic(segment(timelineProgress, pill.captureStart, pill.captureEnd));
            const settleProgress = easeInOutCubic(segment(timelineProgress, pill.captureEnd, 1));

            let x = pill.spawnX;
            let y = pill.spawnY;
            let opacity = 0;
            let scale = pill.scale;
            let rotation = pill.rotation;
            let resolved = 0;

            if (reducedMotion) {
              x = pill.targetX;
              y = pill.targetY;
              opacity = 0.92;
              scale = 0.9;
              rotation = 0;
              resolved = 1;
            } else if (timelineProgress >= pill.fallStart && timelineProgress < pill.fallEnd) {
              x = lerp(pill.spawnX, pill.chaosX, fallProgress);
              y = lerp(pill.spawnY, pill.chaosY, fallProgress);
              opacity = lerp(0.08, 0.96, fallProgress);
              rotation = lerp(pill.rotation, pill.rotation * 0.34, fallProgress);
            } else if (timelineProgress >= pill.fallEnd && timelineProgress < pill.captureStart) {
              const driftX = Math.sin(timelineProgress * 33 + pill.seed * 11) * (1.1 + pill.row * 0.25);
              const driftY = Math.cos(timelineProgress * 29 + pill.seed * 8) * 0.7;
              x = pill.chaosX + driftX;
              y = pill.chaosY + driftY;
              opacity = 0.96;
              rotation = pill.rotation * 0.2;
            } else if (timelineProgress >= pill.captureStart && timelineProgress < pill.captureEnd) {
              x = lerp(pill.chaosX, pill.targetX, captureProgress);
              y = lerp(pill.chaosY, pill.targetY, captureProgress);
              opacity = 0.98;
              scale = lerp(pill.scale, 0.89, captureProgress);
              rotation = lerp(pill.rotation * 0.2, 0, captureProgress);
              resolved = segment(captureProgress, 0.35, 1);
            } else if (timelineProgress >= pill.captureEnd) {
              x = pill.targetX + Math.sin((timelineProgress + pill.seed) * 16) * (0.35 * (1 - settleProgress));
              y = pill.targetY - settleProgress * (pill.row === 0 ? 1.2 : 0.6);
              opacity =
                pill.row === 0
                  ? lerp(0.95, 0.88, settleProgress)
                  : lerp(0.92, 0.24, segment(timelineProgress, 0.82, 1));
              scale = 0.89;
              rotation = 0;
              resolved = 1;
            }

            const hasMeasuredLayer = tokenLayerSize.width > 0 && tokenLayerSize.height > 0;
            const xPx = (x / 100) * tokenLayerSize.width;
            const yPx = (y / 100) * tokenLayerSize.height;

            return (
              <button
                type="button"
                key={pill.id}
                className="hero-workflow__token"
                style={{
                  left: hasMeasuredLayer ? "0px" : `${x.toFixed(3)}%`,
                  top: hasMeasuredLayer ? "0px" : `${y.toFixed(3)}%`,
                  "--token-x": `${xPx.toFixed(2)}px`,
                  "--token-y": `${yPx.toFixed(2)}px`,
                  width: `${pill.width}px`,
                  "--token-opacity": opacity.toFixed(3),
                  "--token-scale": scale.toFixed(3),
                  "--token-rotation": `${rotation.toFixed(2)}deg`,
                  "--token-resolved": resolved.toFixed(3),
                }}
                tabIndex={-1}
              >
                <span className="hero-workflow__token-manual">{pill.task}</span>
                <span className="hero-workflow__token-resolved">
                  {heroWorkflowVisual.calmPipeline[pill.laneIndex]} | {pill.ticket}
                </span>
              </button>
            );
          })}
        </div>

        <div className="hero-workflow__pipeline">
          <div className="hero-workflow__scan" aria-hidden="true" />
          <div className="hero-workflow__stages">
            {heroWorkflowVisual.calmPipeline.map((step, index) => {
              const isActive = stageLevels[index] > 0.5;
              const showTooltip = focusedStage === index;

              return (
                <button
                  type="button"
                  className={`hero-workflow__stage ${isActive ? "is-active" : ""}`.trim()}
                  key={step}
                  onMouseEnter={() => setHoveredStage(index)}
                  onMouseLeave={() => setHoveredStage(null)}
                  onFocus={() => setHoveredStage(index)}
                  onBlur={() => setHoveredStage(null)}
                  onClick={() => setPinnedStage((prev) => (prev === index ? null : index))}
                >
                  <span className="hero-workflow__stage-label">{step}</span>
                  <span className={`hero-workflow__stage-note ${isActive ? "is-visible" : ""}`.trim()}>
                    {heroWorkflowVisual.stepNotes[index]}
                  </span>
                  <span className={`hero-workflow__tooltip ${showTooltip ? "is-visible" : ""}`.trim()}>
                    {heroWorkflowVisual.stepTooltips[index]}
                  </span>
                  {index < heroWorkflowVisual.calmPipeline.length - 1 ? (
                    <i className="hero-workflow__arrow" aria-hidden="true">
                      {"->"}
                    </i>
                  ) : null}
                </button>
              );
            })}
          </div>

          {!reducedMotion ? (
            <div className="hero-workflow__runner" aria-hidden="true">
              <span className="hero-workflow__runner-dot" style={{ "--runner": runnerProgress.toFixed(3) }} />
            </div>
          ) : null}

          <div className="hero-workflow__progress">
            <div className="hero-workflow__progress-track">
              <span style={{ "--progress-scale": (progressFill / 100).toFixed(4) }} />
            </div>
            <div className="hero-workflow__progress-meta">
              <p>
                {timelineProgress < 0.5
                  ? "Capturing input chaos"
                  : timelineProgress < 0.72
                    ? "Applying routing rules"
                    : timelineProgress < 0.9
                      ? "Logging and follow-up"
                      : "Stable system"}
              </p>
              <strong>{progressValue}%</strong>
            </div>
          </div>
        </div>
      </div>

      <p className="hero-workflow__caption">
        Chaotic manual tasks fall in first, then get captured into one dependable automation pipeline.
      </p>

      <div className="hero-workflow__support-grid" aria-label="Workflow support notes">
        {heroWorkflowVisual.supportCards.map((item) => (
          <article className="hero-workflow__support-card" key={item.label}>
            <p className="hero-workflow__support-label">{item.label}</p>
            <p className="hero-workflow__support-body">{item.body}</p>
          </article>
        ))}
      </div>
    </aside>
  );
}
