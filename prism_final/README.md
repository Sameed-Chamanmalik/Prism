# Prism — The Adaptive Web

**Frontend Development using AI — 2026 Hackathon**

Prism fetches a real webpage, reasons about its structure, and live-transforms
it for a chosen accessibility profile (Cognitive Load, Low Vision, Motor
Impairment) — streaming a reasoning trace that explains *why* each change was
made, not just applying it silently.

## Run locally

This project has two parts that both need to be running: the **backend**
(fetches and analyzes real pages) and the **frontend** (the UI). Use two
terminals.

**Terminal 1 — backend:**
```bash
npm install
npm run server
```
Leave this running — it starts the analysis server on `http://localhost:5174`.

**Terminal 2 — frontend:**
```bash
npm run dev
```
Open the printed local URL (usually `http://localhost:5173`). Enter a URL (or
click "Try a demo page"), pick a profile, click **Rebuild page**.

## Build for deployment

```bash
npm run build
```
Outputs a static `dist/` folder for the frontend. Note: the backend
(`server/index.js`) needs to run somewhere too for real-URL fetching to work
in production — deploy it as a small Node service (Render, Railway, a
Supabase Edge Function rewrite, etc.) and point the frontend's `/api` calls
at it.

## How it works

- `server/extract.js` — fetches the target URL server-side (avoids browser
  CORS restrictions) and uses heuristics (via `cheerio`) to pull out
  DOM-like blocks: navigation, hero heading, forms, buttons/CTAs, content
  paragraphs, sidebars, footer, ad-like banners.
- `server/reasoning.js` — the decision engine. For each extracted block and
  the chosen accessibility profile, it decides whether to **remove**,
  **restructure**, or **enhance** it, with a specific plain-language reason.
- `server/index.js` — the `/api/analyze` endpoint tying extraction +
  reasoning together, with error handling for unreachable/blocking sites.
- `src/App.jsx` — calls `/api/analyze`, then streams the returned steps into
  the UI one at a time so the reasoning trace and the transformed page build
  up live, matching what a real per-element AI pass would look like.
- `src/components/TransformView.jsx` / `PageRenderer.jsx` — the side-by-side
  original vs. transformed view.
- `src/components/ReasoningTrace.jsx` — the live streaming trace panel.

### Why a rule engine instead of a live LLM call

The block classification and transformation reasoning are currently a
deterministic rule engine rather than a live per-request LLM call, so a
demo never fails from network latency, rate limits, or a missing API key.
The output shape — `{ blockId, type, action, reason }` per element — is
exactly what an LLM call would return given a classified DOM tree, so it's a
drop-in swap: replace the body of `planTransform()` in
`server/reasoning.js` with a call to Claude/GPT that returns the same JSON
shape, and nothing else in the app needs to change.

## Tech stack

**Frontend:** React 18, Vite, Tailwind CSS
**Backend:** Node, Express, Cheerio (HTML parsing)
