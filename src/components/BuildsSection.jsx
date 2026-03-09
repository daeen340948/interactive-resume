import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { featuredIOSProject, futureBuilds } from "../data/content";
import InteractiveCard from "./InteractiveCard";
import SectionHeading from "./SectionHeading";

function frameScore(frame, lensId) {
  if (!frame.lenses || !lensId) return 0;
  const index = frame.lenses.indexOf(lensId);
  return index === -1 ? 0 : 10 - index;
}

function CaseStudyFrames({ title, frames, activeLens }) {
  const orderedFrames = [...frames]
    .map((frame, index) => ({ ...frame, _score: frameScore(frame, activeLens), _index: index }))
    .sort((a, b) => b._score - a._score || a._index - b._index);

  return (
    <div className="case-study">
      <p className="case-study__title">{title}</p>
      <div className="case-study__grid">
        {orderedFrames.map((frame) => (
          <article className={`case-study__card ${frame._score ? "is-focused" : ""}`.trim()} key={frame.label}>
            <p className="case-study__label">{frame.label}</p>
            <h4>{frame.title}</h4>
            <p>{frame.body}</p>
          </article>
        ))}
      </div>
    </div>
  );
}

export default function BuildsSection({ activeLens }) {
  const [activeScreenshotIndex, setActiveScreenshotIndex] = useState(null);
  const [playerOpen, setPlayerOpen] = useState(false);
  const nextBuild = futureBuilds[0];
  const activeScreenshot =
    activeScreenshotIndex !== null ? featuredIOSProject.screenshots[activeScreenshotIndex] : null;

  useEffect(() => {
    if (!activeScreenshot && !playerOpen) return undefined;

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        setActiveScreenshotIndex(null);
        setPlayerOpen(false);
        return;
      }

      if (activeScreenshot && event.key === "ArrowRight") {
        event.preventDefault();
        setActiveScreenshotIndex((prev) => {
          if (prev === null) return prev;
          return (prev + 1) % featuredIOSProject.screenshots.length;
        });
      }

      if (activeScreenshot && event.key === "ArrowLeft") {
        event.preventDefault();
        setActiveScreenshotIndex((prev) => {
          if (prev === null) return prev;
          return (prev - 1 + featuredIOSProject.screenshots.length) % featuredIOSProject.screenshots.length;
        });
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [activeScreenshot, playerOpen]);

  return (
    <>
      <section className="section" id="builds">
        <SectionHeading
          eyebrow="FEATURED PRODUCT PROOF"
          title="A live product module now, with the next system staged cleanly behind it."
          subtitle="Cataclysm Chase carries the flagship product proof. The next automation build is framed as a structured teaser, not empty placeholder scaffolding."
        />

        <article id="ios-demo" className="ios-showcase glass-panel">
          <div className="ios-showcase__hero">
            <div className="ios-showcase__player-column">
              <div className="ios-showcase__player-frame">
                <div className="ios-showcase__player-head">
                  <p className="ios-showcase__player-label">Playable demo • stays in-page</p>
                  <button
                    type="button"
                    className="btn btn--glass"
                    onClick={() => setPlayerOpen(true)}
                  >
                    Open theater view
                  </button>
                </div>
                <div className="ios-showcase__video-shell">
                  <iframe
                    src={featuredIOSProject.embedUrl}
                    title={featuredIOSProject.videoTitle}
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                  />
                </div>
                <p className="ios-showcase__player-note">
                  The main player now uses the correct widescreen format. Theater view and fullscreen give YouTube the most room to serve the highest quality your device supports.
                </p>
              </div>
            </div>

            <div className="ios-showcase__content">
              <p className="chip chip--magenta">{featuredIOSProject.eyebrow}</p>
              <h3>{featuredIOSProject.title}</h3>
              <p className="ios-showcase__subtitle">{featuredIOSProject.subtitle}</p>
              <p className="ios-showcase__description">{featuredIOSProject.description}</p>

              <CaseStudyFrames
                title={featuredIOSProject.caseStudyTitle}
                frames={featuredIOSProject.caseStudy}
                activeLens={activeLens}
              />

              <div className="ios-showcase__meta-strip" aria-label="Project metadata">
                {featuredIOSProject.metadata.map((item) => (
                  <div className="build-meta" key={item.label}>
                    <span>{item.label}</span>
                    <strong>{item.value}</strong>
                  </div>
                ))}
              </div>

              <div className="ios-showcase__proof">
                <p className="ios-showcase__proof-title">{featuredIOSProject.proofTitle}</p>
                <ul>
                  {featuredIOSProject.proofBullets.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="ios-showcase__gallery-head">
            <div>
              <p className="ios-showcase__gallery-kicker">Supporting screens</p>
              <h4>Product frames that make the demo feel real before you press play.</h4>
            </div>
            <p className="ios-showcase__gallery-note">Tap any screen to inspect it full size.</p>
          </div>

          <div className="ios-showcase__gallery">
            {featuredIOSProject.screenshots.map((shot, index) => (
              <button
                type="button"
                key={shot.label}
                className="ios-shot"
                onClick={() => setActiveScreenshotIndex(index)}
              >
                <div className="ios-shot__image-wrap">
                  <img
                    src={shot.src}
                    alt={shot.alt}
                    width={shot.width}
                    height={shot.height}
                    loading="lazy"
                  />
                </div>
                <div className="ios-shot__caption">
                  <span className="ios-shot__caption-title">{shot.label}</span>
                  <span className="ios-shot__caption-note">{shot.note}</span>
                </div>
              </button>
            ))}
          </div>
        </article>

        <div id="ai-agent">
          <InteractiveCard className="build-card build-card--teaser" glow="rgba(255, 158, 122, 0.18)">
            <div className="build-card__header">
              <div>
                <p className="chip chip--magenta">{nextBuild.eyebrow}</p>
                <h3>{nextBuild.title}</h3>
              </div>
              <span className="pill">{nextBuild.status}</span>
            </div>

            <div className="build-card__intro">
              <p className="build-card__summary">{nextBuild.summary}</p>
              <p className="build-card__objective">{nextBuild.objective}</p>
            </div>

            <CaseStudyFrames
              title={nextBuild.caseStudyTitle}
              frames={nextBuild.caseStudy}
              activeLens={activeLens}
            />

            <div className="build-card__tracks" aria-label="Next build structure">
              {nextBuild.tracks.map((track) => (
                <div className="build-track" key={track.label}>
                  <p className="build-track__label">{track.label}</p>
                  <h4>{track.title}</h4>
                  <p>{track.detail}</p>
                </div>
              ))}
            </div>

            <p className="build-card__footer">{nextBuild.footer}</p>
          </InteractiveCard>
        </div>
      </section>

      <AnimatePresence>
        {playerOpen ? (
          <motion.div
            className="player-lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <button
              type="button"
              className="player-lightbox__backdrop"
              aria-label="Close theater view"
              onClick={() => setPlayerOpen(false)}
            />
            <motion.div
              className="player-lightbox__dialog glass-panel"
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.98 }}
              transition={{ duration: 0.22 }}
              role="dialog"
              aria-modal="true"
              aria-label={`${featuredIOSProject.title} theater view`}
            >
              <div className="player-lightbox__bar">
                <div>
                  <p className="player-lightbox__eyebrow">Theater view</p>
                  <p className="player-lightbox__title">{featuredIOSProject.videoTitle}</p>
                </div>
                <button
                  type="button"
                  className="player-lightbox__close"
                  onClick={() => setPlayerOpen(false)}
                >
                  Close
                </button>
              </div>
              <div className="player-lightbox__shell">
                <iframe
                  src={featuredIOSProject.embedUrl}
                  title={`${featuredIOSProject.videoTitle} expanded`}
                  loading="lazy"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                />
              </div>
            </motion.div>
          </motion.div>
        ) : null}

        {activeScreenshot ? (
          <motion.div
            className="shot-lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <button
              type="button"
              className="shot-lightbox__backdrop"
              aria-label="Close screenshot preview"
              onClick={() => setActiveScreenshotIndex(null)}
            />
            <motion.div
              className="shot-lightbox__dialog glass-panel"
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.97 }}
              transition={{ duration: 0.22 }}
              role="dialog"
              aria-modal="true"
              aria-label={activeScreenshot.label}
            >
              <div className="shot-lightbox__bar">
                <div>
                  <p className="shot-lightbox__eyebrow">Screenshot inspect</p>
                  <p className="shot-lightbox__title">
                    {activeScreenshotIndex + 1} / {featuredIOSProject.screenshots.length}
                  </p>
                </div>
                <div className="shot-lightbox__actions">
                  <button
                    type="button"
                    className="shot-lightbox__nav"
                    onClick={() =>
                      setActiveScreenshotIndex(
                        (activeScreenshotIndex - 1 + featuredIOSProject.screenshots.length) %
                          featuredIOSProject.screenshots.length,
                      )
                    }
                  >
                    Prev
                  </button>
                  <button
                    type="button"
                    className="shot-lightbox__nav"
                    onClick={() =>
                      setActiveScreenshotIndex(
                        (activeScreenshotIndex + 1) % featuredIOSProject.screenshots.length,
                      )
                    }
                  >
                    Next
                  </button>
                  <button
                    type="button"
                    className="shot-lightbox__close"
                    onClick={() => setActiveScreenshotIndex(null)}
                  >
                    Close
                  </button>
                </div>
              </div>
              <div className="shot-lightbox__image-wrap">
                <img
                  src={activeScreenshot.src}
                  alt={activeScreenshot.alt}
                  width={activeScreenshot.width}
                  height={activeScreenshot.height}
                />
              </div>
              <div className="shot-lightbox__meta">
                <p className="shot-lightbox__label">{activeScreenshot.label}</p>
                <p className="shot-lightbox__note">{activeScreenshot.note}</p>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
