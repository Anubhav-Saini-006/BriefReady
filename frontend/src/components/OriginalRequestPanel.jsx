import { Quote } from 'lucide-react'

function renderHighlightedText(originalText, activeEvidence) {
  if (!activeEvidence || !originalText) {
    return originalText
  }

  const index = originalText.indexOf(activeEvidence)
  if (index === -1) {
    return originalText
  }

  const before = originalText.slice(0, index)
  const match = originalText.slice(index, index + activeEvidence.length)
  const after = originalText.slice(index + activeEvidence.length)

  return (
    <>
      {before}
      <mark className="rounded bg-indigo-100 px-1 py-0.5 font-medium text-indigo-950 ring-1 ring-indigo-300 dark:bg-indigo-500/30 dark:text-indigo-100 dark:ring-indigo-400/60">
        {match}
      </mark>
      {after}
    </>
  )
}

export default function OriginalRequestPanel({ originalRequest, activeEvidence }) {
  return (
    <div className="sticky top-0 z-20 w-full border-y border-slate-200 bg-white/95 shadow-md backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
      <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Quote className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-200">
              Original Client Request
            </h2>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {activeEvidence
              ? `Highlighting: "${activeEvidence}"`
              : 'Hover or click a Confirmed or Unclear card to highlight its phrase'}
          </span>
        </div>

        <blockquote className="max-h-32 overflow-y-auto whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm leading-relaxed text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
          {renderHighlightedText(originalRequest, activeEvidence)}
        </blockquote>
      </div>
    </div>
  )
}
