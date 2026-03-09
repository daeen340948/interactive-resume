import { useEffect, useMemo, useState } from "react";
import { profile } from "../data/content";
import { scrollToSection } from "../utils/scrollToSection";

export default function StickyNav({ recruiterMode, onToggleRecruiterMode }) {
  const navLinks = useMemo(
    () => [
      { href: "#top", label: "Overview" },
      { href: "#thesis", label: "Thesis" },
      { href: "#proof", label: "Proof" },
      { href: "#builds", label: "Builds" },
      { href: "#process", label: "Process" },
      { href: "#contact", label: "Contact" },
    ],
    [],
  );
  const [activeId, setActiveId] = useState("top");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const updateActiveSection = () => {
      const offset = window.scrollY + 160;
      let current = "top";

      navLinks.forEach((item) => {
        const id = item.href.slice(1);
        const section = document.getElementById(id);
        if (section && offset >= section.offsetTop) {
          current = id;
        }
      });

      setActiveId(current);
    };

    updateActiveSection();
    window.addEventListener("scroll", updateActiveSection, { passive: true });
    window.addEventListener("resize", updateActiveSection);
    return () => {
      window.removeEventListener("scroll", updateActiveSection);
      window.removeEventListener("resize", updateActiveSection);
    };
  }, [navLinks]);

  useEffect(() => {
    const closeMenu = () => setMenuOpen(false);
    window.addEventListener("resize", closeMenu);
    return () => window.removeEventListener("resize", closeMenu);
  }, []);

  const handleNavClick = (href) => (event) => {
    setMenuOpen(false);

    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) {
      return;
    }

    if (!href.startsWith("#")) return;

    event.preventDefault();
    scrollToSection(href.slice(1));
  };

  return (
    <header className="sticky-nav-wrap">
      <nav className="sticky-nav glass-panel" aria-label="Section navigation">
        <a className="sticky-nav__brand" href="#top" onClick={handleNavClick("#top")}>
          {profile.navBrand}
        </a>

        <div className="sticky-nav__links">
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={activeId === item.href.slice(1) ? "is-active" : ""}
              aria-current={activeId === item.href.slice(1) ? "page" : undefined}
              onClick={handleNavClick(item.href)}
            >
              {item.label}
            </a>
          ))}
        </div>

        <div className="sticky-nav__actions">
          <span className="sticky-nav__hint">Cmd/Ctrl + K</span>
          <button
            type="button"
            className={`scan-toggle ${recruiterMode ? "is-active" : ""}`.trim()}
            onClick={onToggleRecruiterMode}
          >
            {recruiterMode ? "Brief Mode" : "Full Mode"}
          </button>
          <button
            type="button"
            className={`sticky-nav__menu-btn ${menuOpen ? "is-open" : ""}`.trim()}
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-panel"
            aria-label="Toggle navigation menu"
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </nav>

      <div className={`sticky-nav__mobile-panel glass-panel ${menuOpen ? "is-open" : ""}`.trim()} id="mobile-nav-panel">
        <div className="sticky-nav__mobile-links">
          {navLinks.map((item) => (
            <a
              key={`mobile-${item.href}`}
              href={item.href}
              className={activeId === item.href.slice(1) ? "is-active" : ""}
              onClick={handleNavClick(item.href)}
            >
              {item.label}
            </a>
          ))}
        </div>
        <button
          type="button"
          className={`scan-toggle ${recruiterMode ? "is-active" : ""}`.trim()}
          onClick={() => {
            onToggleRecruiterMode();
            setMenuOpen(false);
          }}
        >
          {recruiterMode ? "Brief Mode" : "Full Mode"}
        </button>
      </div>
    </header>
  );
}
