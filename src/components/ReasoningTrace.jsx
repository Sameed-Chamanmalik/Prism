import React from 'react'

const ACTION_STYLE = {
  remove: 'bg-red-500/10 text-red-300 border-red-500/20',
  restructure: 'bg-amber-500/10 text-amber-300 border-amber-500/20',
  enhance: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20',
}

const ACTION_LABEL = {
  remove: 'Remove',
  restructure: 'Restructure',
  enhance: 'Enhance',
}

export default function ReasoningTrace({ steps, summary, running }) {
  return (
    <div className="flex h-full min-h-[420px] flex-col rounded-2xl border border-slate-800 bg-slate-900 p-5 shadow-panel lg:min-h-0">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-prism-400" />
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            AI reasoning trace
          </span>
        </div>
        {running && (
          <span className="text-xs font-medium text-prism-400">Processing…</span>
        )}
      </div>
      <div className="panel-scroll flex-1 space-y-3 overflow-y-auto pr-1 text-sm">
        {steps.length === 0 && !running && (
          <p className="text-xs leading-relaxed text-slate-500">
            Enter a URL and pick a profile, then run Prism to see the reasoning
            for every change, live.
          </p>
        )}
        {steps.map((s, i) => (
          <div key={s.blockId + i} className="trace-line leading-relaxed">
            <span
              className={`mb-1.5 mr-0 inline-block rounded-md border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${ACTION_STYLE[s.action]}`}
            >
              {ACTION_LABEL[s.action]}
            </span>
            <p className="text-slate-300">{s.reason}</p>
          </div>
        ))}
      </div>
      {summary && !running && (
        <div className="mt-4 border-t border-slate-800 pt-4 text-xs font-medium leading-relaxed text-prism-300">
          {summary}
        </div>
      )}
    </div>
  )
}
