import React from 'react'
import PageRenderer from './PageRenderer.jsx'

export default function TransformView({ site, plan, profileId, revealedIds }) {
  return (
    <div
      className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-panel"
      style={{ minHeight: 420 }}
    >
      {site?.url && (
        <div className="truncate border-b border-slate-200 bg-surface-subtle px-4 py-2.5 text-xs font-medium text-slate-500 sm:px-5">
          {site.url}
        </div>
      )}
      <div className="grid grid-cols-1 divide-y divide-slate-200 bg-surface-subtle sm:grid-cols-2 sm:divide-x sm:divide-y-0">
        <div className="p-4 sm:p-5">
          <div className="mb-3 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-slate-300" />
            <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              Original
            </span>
          </div>
          <PageRenderer site={site} mode="original" />
        </div>
        <div className="bg-white p-4 sm:p-5">
          <div className="mb-3 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-prism-500" />
            <span className="text-[11px] font-semibold uppercase tracking-wide text-prism-600">
              Transformed — live
            </span>
          </div>
          <PageRenderer
            site={site}
            mode="transformed"
            plan={plan}
            profileId={profileId}
            revealedIds={revealedIds}
          />
        </div>
      </div>
    </div>
  )
}
