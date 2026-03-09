import { motion } from "framer-motion";
import { heroContacts, heroSignals, heroTools, profile } from "../data/content";
import ChaosWorkflowPanel from "./ChaosWorkflowPanel";

export default function HeroSection() {
  return (
    <section className="section portfolio-hero" id="top">
      <div className="portfolio-hero__grid">
        <motion.div
          className="portfolio-hero__content glass-panel"
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="portfolio-hero__eyebrow">{profile.portfolioLabel}</p>
          <h1 className="portfolio-hero__title">{profile.primaryRole}</h1>
          <p className="portfolio-hero__lede">{profile.heroSubline}</p>
          <p className="portfolio-hero__support">{profile.heroOwnershipLine}</p>

          <div className="portfolio-hero__tools" aria-label="Core focus areas">
            {heroTools.map((tool) => (
              <span key={tool} className="pill">
                {tool}
              </span>
            ))}
          </div>

          <div className="portfolio-hero__actions">
            <a className="btn btn--primary magnetic" href="#proof">
              View selected proof
            </a>
            <a className="btn btn--secondary magnetic" href="#contact">
              Start a conversation
            </a>
          </div>

          <div className="portfolio-hero__contact-grid" aria-label="Primary contact and profile links">
            {heroContacts.map((item) => (
              <a
                key={item.label}
                className="portfolio-hero__contact-card"
                href={item.href}
                target={item.external ? "_blank" : undefined}
                rel={item.external ? "noreferrer" : undefined}
              >
                <span className="portfolio-hero__contact-label">{item.label}</span>
                <strong className="portfolio-hero__contact-value">{item.value}</strong>
                <span className="portfolio-hero__contact-hint">{item.hint}</span>
              </a>
            ))}
          </div>

          <div className="portfolio-hero__meta">
            <span>{profile.location}</span>
            <span>{profile.timezoneLine}</span>
            <span>{profile.availabilityLine}</span>
          </div>
        </motion.div>

        <motion.div
          className="portfolio-hero__visual-wrap"
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
        >
          <ChaosWorkflowPanel />
          <div className="portfolio-hero__signal-grid">
            {heroSignals.map((signal, index) => (
              <motion.article
                key={signal.label}
                className="portfolio-hero__signal-card glass-panel"
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.45, delay: index * 0.08 }}
              >
                <p className="portfolio-hero__signal-label">{signal.label}</p>
                <p className="portfolio-hero__signal-value">{signal.value}</p>
              </motion.article>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
