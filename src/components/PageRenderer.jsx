import React from 'react'

const TYPE_LABEL = {
  nav: 'Nav',
  'banner-ad': 'Ad',
  hero: 'Hero',
  cta: 'CTA',
  content: 'Content',
  sidebar: 'Side',
  form: 'Form',
  footer: 'Footer',
  image: 'Image',
}

function TypeBadge({ type }) {
  return (
    <span className="mr-2 inline-flex shrink-0 rounded px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-slate-400 ring-1 ring-slate-200">
      {TYPE_LABEL[type] || type}
    </span>
  )
}

function OriginalBlock({ block }) {
  const dense = block.weight === 'high'
  return (
    <div
      className={`rounded-lg border border-slate-200/80 bg-white px-3 py-2.5 text-xs leading-relaxed text-slate-600 ${
        dense ? 'font-medium' : ''
      }`}
    >
      <TypeBadge type={block.type} />
      {block.text}
    </div>
  )
}

function TransformedBlock({ block, step, profileId }) {
  if (!step || step.action === 'remove') return null

  const isLowVision = profileId === 'lowVision'
  const isMotor = profileId === 'motor'
  const isCognitive = profileId === 'cognitive'

  const base = 'rounded-lg border transition-all duration-300'
  const sizing = isLowVision
    ? 'px-4 py-3 text-base font-semibold'
    : isMotor
    ? 'px-4 py-4 text-sm font-medium'
    : 'px-3 py-2.5 text-sm'

  const emphasis =
    block.type === 'hero'
      ? 'border-prism-200 bg-prism-50 text-ink'
      : block.type === 'cta'
      ? 'border-prism-500 bg-prism-600 text-white text-center font-semibold shadow-sm'
      : block.type === 'nav'
      ? 'border-slate-200 bg-slate-50 text-slate-800'
      : 'border-slate-200 bg-white text-slate-700'

  let label = block.text
  if (block.type === 'nav') {
    const items = block.text.split('·').map((s) => s.trim())
    const keep = isCognitive ? items.slice(0, 3) : isMotor ? items.slice(0, 4) : items.slice(0, 5)
    label = keep.join('  ·  ')
  }
  if (block.type === 'cta') {
    label = label.split('(')[0].split('/')[0].trim() || 'Continue'
  }
  if (block.type === 'form') {
    label = isCognitive || isMotor
      ? `Step 1 — ${label} [progress bar]`
      : `${label} (large field, clear label above)`
  }
  if (block.type === 'content' && isCognitive) {
    label = `${label.slice(0, 90)}${label.length > 90 ? '…' : ''} — shown one at a time`
  }

  return <div className={`${base} ${sizing} ${emphasis}`}>{label}</div>
}

export default function PageRenderer({ site, mode, plan, profileId, revealedIds }) {
  if (mode === 'original') {
    return (
      <div className="space-y-2">
        {site.blocks.map((b) => (
          <OriginalBlock key={b.id} block={b} />
        ))}
      </div>
    )
  }

  const planMap = new Map((plan?.steps || []).map((s) => [s.blockId, s]))

  return (
    <div className="space-y-2">
      {site.blocks.map((b) => {
        const step = planMap.get(b.id)
        const revealed = !revealedIds || revealedIds.has(b.id)
        if (!revealed) return null
        return <TransformedBlock key={b.id} block={b} step={step} profileId={profileId} />
      })}
    </div>
  )
}
