import { profile } from "../data/content";

export default function MobileActionBar() {
  return (
    <div className="mobile-cta" aria-label="Quick contact actions">
      <a className="btn btn--primary magnetic" href={`mailto:${profile.email}`}>
        Email
      </a>
      <a className="btn btn--secondary magnetic" href={profile.whatsappLink} target="_blank" rel="noreferrer">
        WhatsApp
      </a>
    </div>
  );
}
