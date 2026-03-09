import { AnimatePresence, motion } from "framer-motion";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { profile, proofLenses } from "../data/content";
import { scrollToSection } from "../utils/scrollToSection";

function scrollToId(id, smooth = true) {
  scrollToSection(id, smooth);
}

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.top = "-9999px";
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand("copy");
  document.body.removeChild(textarea);
}

export default function CommandPalette({
  activeLens,
  recruiterMode,
  motionReduced,
  onSelectProofLens,
  onToggleRecruiterMode,
  onToggleMotionReduced,
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const deferredQuery = useDeferredValue(query);

  const commands = useMemo(() => {
    const activeLensData = proofLenses.find((item) => item.id === activeLens) || proofLenses[0];

    return [
      {
        id: "go-thesis",
        group: "Jump",
        label: "Jump to Thesis",
        description: "Open the operating thesis and systems section.",
        search: "thesis positioning operating thesis",
        action: () => scrollToId("thesis", !motionReduced),
      },
      {
        id: "go-proof",
        group: "Jump",
        label: "Jump to Proof",
        description: "Open the curated proof architecture.",
        search: "proof selected proof credibility",
        action: () => scrollToId("proof", !motionReduced),
      },
      {
        id: "open-selected-proof",
        group: "Proof",
        label: `Open Selected Proof (${activeLensData.label})`,
        description: "Jump to proof using the currently active curator lens.",
        search: `selected proof ${activeLensData.label.toLowerCase()} curator lens`,
        action: () => scrollToId("proof", !motionReduced),
      },
      ...proofLenses.map((lens) => ({
        id: `lens-${lens.id}`,
        group: "Proof",
        label: `Focus ${lens.label} Lens`,
        description: lens.description,
        search: `${lens.label} lens proof curator`,
        action: () => {
          onSelectProofLens(lens.id);
          scrollToId("proof", !motionReduced);
        },
      })),
      {
        id: "go-builds",
        group: "Jump",
        label: "Open Builds",
        description: "Jump to flagship product proof and build case studies.",
        search: "builds coming soon case study",
        action: () => scrollToId("builds", !motionReduced),
      },
      {
        id: "go-ios-demo",
        group: "Jump",
        label: "Open iOS Demo",
        description: "Jump directly to Cataclysm Chase.",
        search: "ios demo game cataclysm chase mobile",
        action: () => scrollToId("ios-demo", !motionReduced),
      },
      {
        id: "go-process",
        group: "Jump",
        label: "Open Process",
        description: "Jump to working style and operator process.",
        search: "process working style workflow",
        action: () => scrollToId("process", !motionReduced),
      },
      {
        id: "go-contact",
        group: "Jump",
        label: "Open Contact",
        description: "Jump to the closing CTA and contact section.",
        search: "contact availability email",
        action: () => scrollToId("contact", !motionReduced),
      },
      {
        id: "email-me",
        group: "Action",
        label: "Email Me",
        description: "Open a direct email draft.",
        search: "email contact message",
        action: () => {
          window.location.href = `mailto:${profile.email}`;
        },
      },
      {
        id: "copy-email",
        group: "Action",
        label: "Copy Email Address",
        description: "Copy the email to your clipboard.",
        search: "copy email address",
        action: async () => copyText(profile.email),
      },
      {
        id: "open-resume",
        group: "Action",
        label: "Open Resume PDF",
        description: "Open the document version of the portfolio.",
        search: "resume pdf cv",
        disabled: !profile.resumeUrl,
        action: () => {
          if (profile.resumeUrl) window.open(profile.resumeUrl, "_blank", "noreferrer");
        },
      },
      {
        id: "toggle-mode",
        group: "Mode",
        label: recruiterMode ? "Switch to Full Mode" : "Switch to Brief Mode",
        description: "Toggle condensed recruiter reading mode.",
        search: "mode brief full",
        action: onToggleRecruiterMode,
      },
      {
        id: "toggle-motion",
        group: "Mode",
        label: motionReduced ? "Enable Full Motion" : "Reduce Motion",
        description: "Adjust motion intensity across the site.",
        search: "motion animation reduce",
        action: onToggleMotionReduced,
      },
    ];
  }, [activeLens, motionReduced, onSelectProofLens, onToggleMotionReduced, onToggleRecruiterMode, recruiterMode]);

  const filtered = useMemo(() => {
    const normalized = deferredQuery.trim().toLowerCase();

    return commands
      .map((command, index) => {
        if (!normalized) return { ...command, _score: 1, _index: index };

        const label = command.label.toLowerCase();
        const description = command.description.toLowerCase();
        const haystack = `${command.label} ${command.description} ${command.search} ${command.group}`.toLowerCase();

        let score = 0;
        if (label.startsWith(normalized)) score += 7;
        if (label.includes(normalized)) score += 4;
        if (description.includes(normalized)) score += 2;
        if (haystack.includes(normalized)) score += 1;

        return { ...command, _score: score, _index: index };
      })
      .filter((command) => command._score > 0)
      .sort((a, b) => b._score - a._score || a._index - b._index);
  }, [commands, deferredQuery]);

  const closePalette = () => {
    setOpen(false);
    setQuery("");
    setSelectedIndex(0);
  };

  useEffect(() => {
    const onKeyDown = (event) => {
      const isToggle = (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k";
      if (isToggle) {
        event.preventDefault();
        if (open) {
          closePalette();
        } else {
          setOpen(true);
        }
        return;
      }

      if (!open) return;

      if (event.key === "Escape") {
        closePalette();
      }

      if (event.key === "ArrowDown") {
        event.preventDefault();
        setSelectedIndex((prev) => Math.min(prev + 1, Math.max(0, filtered.length - 1)));
      }

      if (event.key === "ArrowUp") {
        event.preventDefault();
        setSelectedIndex((prev) => Math.max(prev - 1, 0));
      }

      if (event.key === "Enter") {
        event.preventDefault();
        const command = filtered[selectedIndex];
        if (command && !command.disabled) {
          Promise.resolve(command.action()).finally(closePalette);
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [filtered, open, selectedIndex]);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="command-palette"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <button type="button" className="command-palette__backdrop" onClick={closePalette} />
          <motion.div
            className="command-palette__panel glass-panel"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="command-palette__meta">
              <p className="command-palette__eyebrow">Power nav</p>
              <p className="command-palette__hint">Enter to run • Esc to close</p>
            </div>
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setSelectedIndex(0);
              }}
              placeholder="Type a command, section, or proof lens..."
              aria-label="Command palette input"
            />
            <ul>
              {filtered.map((command, index) => (
                <li key={command.id}>
                  <button
                    type="button"
                    className={`command-palette__item ${index === selectedIndex ? "is-selected" : ""} ${
                      command.disabled ? "is-disabled" : ""
                    }`.trim()}
                    onClick={() => {
                      if (command.disabled) return;
                      Promise.resolve(command.action()).finally(closePalette);
                    }}
                    disabled={command.disabled}
                  >
                    <span className="command-palette__item-main">
                      <strong>{command.label}</strong>
                      <span>{command.description}</span>
                    </span>
                    <span className="command-palette__item-group">{command.group}</span>
                  </button>
                </li>
              ))}
              {filtered.length === 0 ? (
                <li>
                  <p className="command-palette__empty">No command found for "{query}"</p>
                </li>
              ) : null}
            </ul>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
