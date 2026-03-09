# Interactive Resume - Daeen Fahim

A premium, interactive, browser-based resume built with React + Vite and Framer Motion.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed in terminal (usually `http://localhost:5173`).

## Build

```bash
npm run build
npm run preview
```

## Edit content safely

All primary resume text lives in:

- `src/data/content.js`

Update text, links, lists, and section content there. The layout components read from this file, so you can change wording without touching animation/layout code.

## Add proof images

The proof image cards look for these files:

- `public/media/jessie-travel-01.jpg`
- `public/media/jessie-travel-02.jpg`
- `public/media/jessie-travel-03.jpg`
- `public/media/jessie-travel-04.jpg`

If a file is missing, the site shows a styled fallback card automatically.

## One thing to remember over time

If you only maintain one file, maintain `src/data/content.js`.
That file controls:

- hero copy and trust strip
- system map nodes and edges
- proof cards and overlays
- proof image gallery entries
- experience bullets + case study drawers
- availability links and resume URL

## Project structure

- `src/App.jsx` - top-level page composition and loader flow
- `src/components/` - reusable and section components
- `src/data/content.js` - source-of-truth resume data
- `src/styles.css` - global visual system and section styling
- `public/favicon.svg` - favicon
- `public/og-card.svg` - social preview image
- `public/Daeen-Fahim-Resume.pdf` - downloadable resume fallback

## Optional deploy (Vercel)

1. Push this folder to GitHub.
2. Import the repo into [Vercel](https://vercel.com).
3. Use defaults (`npm run build`, output `dist`).
4. Deploy.

## Improvement roadmap (over time)

Use this order so improvements keep increasing hiring conversion:

1. Weekly (10 min): update proof/outcomes in `src/data/content.js`.
2. Bi-weekly (10 min): test mobile layout and CTA flow on an actual phone.
3. Monthly (15 min): run `npm run lint` and `npm run build` before publishing.
4. Monthly (15 min): refresh top hero line and week 1-2 deployment bullets based on role targets.
5. Quarterly (20 min): add or replace one proof card with your newest real result.
6. Quarterly (20 min): improve accessibility checks (keyboard-only navigation, reduced motion, color contrast).
7. When ready: add real `githubUrl` and `resumeUrl` in `src/data/content.js` so buttons auto-appear.
