import React, { useState, useRef, useCallback } from 'react'
import { streamSteps } from './lib/transform.js'
import UrlInput from './components/UrlInput.jsx'
import ProfilePicker from './components/ProfilePicker.jsx'
import TransformView from './components/TransformView.jsx'
import ReasoningTrace from './components/ReasoningTrace.jsx'

export default function App() {
  const [url, setUrl] = useState('')
  const [profileId, setProfileId] = useState('cognitive')
  const [loading, setLoading] = useState(false)
  const [running, setRunning] = useState(false)
  const [site, setSite] = useState(null)
  const [plan, setPlan] = useState(null)
  const [traceSteps, setTraceSteps] = useState([])
  const [revealedIds, setRevealedIds] = useState(null)
  const [summary, setSummary] = useState('')
  const [error, setError] = useState('')
  const stopRef = useRef(null)

  const runTransform = useCallback(async () => {
    if (stopRef.current) stopRef.current()
    setError('')
    setLoading(true)
    setRunning(false)
    setTraceSteps([])
    setSummary('')
    setRevealedIds(new Set())
    setPlan(null)
    setSite(null)

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, profile: profileId }),
      })
      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'Something went wrong analyzing that page.')
        setLoading(false)
        return
      }

      setLoading(false)
      setRunning(true)
      setSite(data.site)

      const revealed = new Set()
      stopRef.current = streamSteps(data.plan.steps, data.plan.summary, {
        stepDelayMs: 380,
        onStep: (step) => {
          setTraceSteps((prev) => [...prev, step])
          revealed.add(step.blockId)
          setRevealedIds(new Set(revealed))
          setPlan((prev) => ({ steps: [...(prev?.steps || []), step] }))
        },
        onDone: (summaryText) => {
          setRunning(false)
          setSummary(summaryText)
        },
      })
    } catch (err) {
      setLoading(false)
      setError('Could not reach the analysis server. Is it running? (npm run server)')
    }
  }, [url, profileId])

  const busy = loading || running

  return (
    <div className="min-h-screen bg-surface-muted text-ink">
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-prism-500 to-prism-700 shadow-sm shadow-prism-200/50"
              aria-hidden="true"
            >
              <svg className="h-5 w-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v18M3 12h18" opacity="0.4" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M7 7l10 10M17 7L7 17" />
              </svg>
            </div>
            <div>
              <div className="text-[15px] font-semibold leading-tight tracking-tight">Prism</div>
              <div className="text-[11px] font-medium leading-tight text-slate-400">The Adaptive Web</div>
            </div>
          </div>
          <div className="hidden items-center gap-2 rounded-full border border-slate-200 bg-surface-subtle px-3 py-1.5 text-xs font-medium text-slate-500 sm:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Adaptive accessibility engine
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-10 px-4 py-10 sm:px-8 sm:py-14">
        <section className="max-w-2xl">
          <h1 className="mb-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Give it a URL. Pick who's using it.
          </h1>
          <p className="text-[15px] leading-relaxed text-slate-500">
            Prism fetches a real page, reasons about its structure, and restructures
            it live for a chosen accessibility need — showing its reasoning for
            every change, not just the result.
          </p>
        </section>

        <section className="space-y-8 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card sm:p-7">
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="step-badge">1</span>
              <h2 className="text-sm font-semibold text-slate-700">Enter a URL</h2>
            </div>
            <UrlInput value={url} onChange={setUrl} disabled={busy} />
          </div>

          <div className="h-px bg-slate-100" />

          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="step-badge">2</span>
              <h2 className="text-sm font-semibold text-slate-700">Choose who's using it</h2>
            </div>
            <ProfilePicker value={profileId} onChange={setProfileId} disabled={busy} />
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              onClick={runTransform}
              disabled={busy || !url.trim()}
              className="inline-flex items-center justify-center rounded-xl bg-prism-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm shadow-prism-200/60 transition-colors hover:bg-prism-700 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-prism-600"
            >
              {loading ? 'Fetching page…' : running ? 'Transforming…' : 'Run Prism'}
            </button>
            {summary && !busy && <span className="text-sm text-slate-500">{summary}</span>}
            {error && (
              <span className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-sm text-red-600">
                {error}
              </span>
            )}
          </div>
        </section>

        <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <div className="lg:col-span-2">
            {site ? (
              <TransformView
                site={site}
                plan={plan}
                profileId={profileId}
                revealedIds={revealedIds}
              />
            ) : (
              <div
                className="flex items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 text-center text-sm text-slate-400 shadow-card"
                style={{ minHeight: 420 }}
              >
                {loading
                  ? 'Fetching and analyzing the page…'
                  : 'No page loaded yet. Enter a URL above and run Prism to see the transformation.'}
              </div>
            )}
          </div>
          <div className="min-h-[420px] lg:min-h-0">
            <ReasoningTrace steps={traceSteps} summary={summary} running={running} />
          </div>
        </section>

        <footer className="border-t border-slate-200 pt-6 text-xs text-slate-400">
          Prism · Live accessibility transformation with transparent AI reasoning
        </footer>
      </main>
    </div>
  )
}
