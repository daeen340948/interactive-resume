import { footerLine, profile } from "../data/content";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <p>
        {profile.name} | {year}
      </p>
      <p>{footerLine}</p>
    </footer>
  );
}
