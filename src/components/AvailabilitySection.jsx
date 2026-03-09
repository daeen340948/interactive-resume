import { useEffect, useState } from "react";
import { availability, profile } from "../data/content";
import InteractiveCard from "./InteractiveCard";
import SectionHeading from "./SectionHeading";

function formatTime(timeZone) {
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone,
  }).format(new Date());
}

export default function AvailabilitySection() {
  const [atlantaTime, setAtlantaTime] = useState(formatTime("America/New_York"));
  const [islamabadTime, setIslamabadTime] = useState(formatTime("Asia/Karachi"));

  useEffect(() => {
    const updateTimes = () => {
      setAtlantaTime(formatTime("America/New_York"));
      setIslamabadTime(formatTime("Asia/Karachi"));
    };

    updateTimes();
    const interval = window.setInterval(updateTimes, 60000);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <section className="section" id="contact">
      <SectionHeading
        eyebrow="CONTACT"
        title="Bring me in where structure, execution, and communication all matter."
        subtitle={availability.title}
      />

      <InteractiveCard className="contact-card" glow="rgba(112, 222, 255, 0.24)">
        <div className="contact-card__grid">
          <div className="contact-card__copy">
            <p className="chip">Best fit right now</p>
            <p>{availability.body}</p>
            <div className="contact-card__fit-grid">
              {availability.bestFit.map((item) => (
                <article className="contact-fit" key={item.label}>
                  <p className="contact-fit__label">{item.label}</p>
                  <p className="contact-fit__body">{item.body}</p>
                </article>
              ))}
            </div>
            <p className="contact-card__meta">
              {availability.metaLine
                .replace("{{atlantaTime}}", atlantaTime)
                .replace("{{islamabadTime}}", islamabadTime)}
            </p>
          </div>

          <div className="contact-card__side">
            <div className="contact-card__decision">
              <p className="contact-card__decision-label">Why reach out now</p>
              <h3>{availability.decisionTitle}</h3>
              <p>{availability.decisionBody}</p>
            </div>

            <div className="availability-ways">
              {availability.waysToWork.map((item) => (
                <span key={item} className="pill">
                  {item}
                </span>
              ))}
            </div>

            <div className="availability-actions">
              <a className="btn btn--primary magnetic" href={`mailto:${profile.email}`}>
                Email me
              </a>
              <a className="btn btn--secondary magnetic" href={profile.whatsappLink} target="_blank" rel="noreferrer">
                WhatsApp
              </a>
            </div>

            <p className="contact-card__closing">{availability.closing}</p>
            <p className="contact-card__seal">{availability.seal}</p>

            {profile.resumeUrl ? (
              <a className="contact-card__resume" href={profile.resumeUrl} target="_blank" rel="noreferrer">
                {profile.resumeLabel}
              </a>
            ) : null}
          </div>
        </div>
      </InteractiveCard>
    </section>
  );
}
