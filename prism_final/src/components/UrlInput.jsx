import React from 'react'

export default function UrlInput({ value, onChange, disabled }) {
  return (
    <div>
      <input
        type="url"
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Enter a public webpage URL"
        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink shadow-sm transition placeholder:text-slate-400 focus:border-prism-500 focus:outline-none focus:ring-2 focus:ring-prism-100 disabled:opacity-50"
      />
      <p className="mt-2 text-xs leading-relaxed text-slate-400">
        Paste any public webpage URL. Sites that block automated requests or require
        login won't work.
      </p>
    </div>
  )
}
