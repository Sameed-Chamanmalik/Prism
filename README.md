# Prism — The Adaptive Web

**Frontend Development using AI — 2026 Hackathon**

Prism live-transforms a web page for a specific accessibility profile (cognitive
load, low vision, or motor impairment) and shows a streaming reasoning trace
explaining *why* each change was made — not just applying it silently.

## Run locally

```bash
npm install
npm run dev
```

Open the printed local URL. Pick a demo site, pick a profile, click **Run Prism**.

## Build

```bash
npm run build
npm run preview
```

## How it works

- `src/data/demoSites.js` — two pre-built "messy" demo sites (a news portal and a
  government permit portal), each modeled as a flat list of DOM-like blocks
  (`nav`, `hero`, `cta`, `content`, `form`, `sidebar`, `banner-ad`, `footer`).
- `src/lib/transform.js` — the reasoning engine. For a given site + accessibility
  profile it decides, per block, whether to **remove**, **restructure**, or
  **enhance** it, and produces a plain-language reason for each decision. It then
  streams those decisions one at a time (`streamTransform`) to simulate an AI
  reading through the page live.
- `src/components/TransformView.jsx` — side-by-side original vs. transformed page.
- `src/components/ReasoningTrace.jsx` — the live streaming trace panel, Prism's
  core differentiator versus existing accessibility overlays.

### Why a rule engine instead of a live LLM call in this build

This build ships as a **deterministic reasoning engine** rather than a live
per-request LLM call, specifically so the demo can never fail from network
latency, rate limits, or a missing API key mid-presentation. The output shape —
`{ blockId, action, reason }` per element — is exactly what an LLM call would
return given a classified DOM tree, so it's a drop-in swap.

To wire in a real model (e.g. Claude), replace `planTransform()` in
`src/lib/transform.js` with a call to a backend/serverless function that:

1. Accepts the site's block list + chosen profile.
2. Prompts the model to return a JSON array of `{ blockId, action, reason }`
   given the same categories used here (`remove` / `restructure` / `enhance`).
3. Returns that array to the frontend, which already knows how to render it —
   no other component needs to change.

Keep the model call server-side (Supabase Edge Function, Node/Express route, etc.)
rather than calling the Anthropic/OpenAI API directly from the browser, since
browser-side calls expose API keys and most LLM providers block direct
cross-origin requests from a page anyway.

## Extending to real, arbitrary URLs

The full architecture (see project report) fetches an arbitrary live URL,
parses its DOM, classifies nodes, and proxies a rewritten version back through
an iframe. That path is real but has real engineering risk (CORS, broken
relative asset paths, sites that actively block being framed) — this build
scopes to two pre-tested demo sites so every demo run is guaranteed reliable.
The block-based transform engine here is written so a real DOM-classification
step could populate `site.blocks` from a live page instead of the static
`demoSites.js` array, without changing anything downstream.

## Tech stack

React 18 · Vite · Tailwind CSS — no backend required to run this build.
