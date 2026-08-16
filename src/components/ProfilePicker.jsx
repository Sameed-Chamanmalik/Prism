import React from 'react'
import { PROFILES } from '../lib/transform.js'

const PROFILE_ACCENT = {
  cognitive: {
    gradient: 'from-violet-500 to-purple-600',
    ring: 'ring-violet-200',
    activeBorder: 'border-violet-500',
    activeBg: 'bg-violet-50/80',
  },
  lowVision: {
    gradient: 'from-amber-500 to-orange-600',
    ring: 'ring-amber-200',
    activeBorder: 'border-amber-500',
    activeBg: 'bg-amber-50/80',
  },
  motor: {
    gradient: 'from-cyan-500 to-blue-600',
    ring: 'ring-cyan-200',
    activeBorder: 'border-cyan-500',
    activeBg: 'bg-cyan-50/80',
  },
}

export default function ProfilePicker({ value, onChange, disabled }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {Object.values(PROFILES).map((p) => {
        const active = value === p.id
        const accent = PROFILE_ACCENT[p.id] || PROFILE_ACCENT.cognitive
        return (
          <button
            key={p.id}
            type="button"
            disabled={disabled}
            onClick={() => onChange(p.id)}
            className={`rounded-xl border p-4 text-left transition-all duration-150 ${
              active
                ? `${accent.activeBorder} ${accent.activeBg} shadow-card ring-1 ${accent.ring}`
                : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-card-hover'
            } ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
          >
            <div className="flex items-start gap-3">
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${accent.gradient} text-white shadow-sm`}
                aria-hidden="true"
              >
                <span className="text-[10px] font-bold uppercase">
                  {p.id === 'cognitive' ? 'CL' : p.id === 'lowVision' ? 'LV' : 'MI'}
                </span>
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-ink">{p.label}</div>
                <div className="mt-1 text-xs leading-relaxed text-slate-500">{p.description}</div>
              </div>
            </div>
          </button>
        )
      })}
    </div>
  )
}
