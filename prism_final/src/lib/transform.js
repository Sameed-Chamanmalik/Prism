// The actual reasoning (block extraction + per-element decisions) now happens
// server-side in server/reasoning.js against a real fetched page — see
// server/index.js's /api/analyze endpoint. This file just holds the profile
// metadata for the UI and a small helper to reveal an already-computed plan
// one step at a time, so the reasoning trace still streams in live rather
// than appearing all at once.

export const PROFILES = {
  cognitive: {
    id: 'cognitive',
    label: 'Cognitive Load',
    description: 'Fewer choices, one task at a time, plain language.',
  },
  lowVision: {
    id: 'lowVision',
    label: 'Low Vision',
    description: 'Larger text, higher contrast, decluttered layout.',
  },
  motor: {
    id: 'motor',
    label: 'Motor Impairment',
    description: 'Bigger targets, fewer interactions, no hover-only controls.',
  },
}

/**
 * Reveals an already-computed steps array one entry at a time, calling
 * onStep for each and onDone with the summary once finished. Returns a
 * cancel function.
 */
export function streamSteps(steps, summary, { onStep, onDone, stepDelayMs = 380 } = {}) {
  let i = 0
  const timer = setInterval(() => {
    if (i >= steps.length) {
      clearInterval(timer)
      onDone?.(summary)
      return
    }
    onStep?.(steps[i])
    i += 1
  }, stepDelayMs)
  return () => clearInterval(timer)
}
