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
      <mark className="rounded bg-indigo-100 px-1 py-0.5 font-medium text-indigo-950 ring-1 ring-indigo-300">
        {match}
      </mark>
      {after}
    </>
  )
}

export default function OriginalRequestPanel({ originalRequest, activeEvidence }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-slate-50 p-5 shadow-sm">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Quote className="h-4 w-4 text-slate-500" />
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-700">
            Original Client Request
          </h2>
        </div>
        <span className="rounded-md bg-white px-2 py-0.5 text-[11px] font-medium text-slate-500 ring-1 ring-slate-200">
          Verbatim Reference
        </span>
      </div>

      <blockquote className="whitespace-pre-wrap rounded-xl border border-slate-200 bg-white p-4 text-sm leading-relaxed text-slate-800">
        {renderHighlightedText(originalRequest, activeEvidence)}
      </blockquote>

      <p className="mt-2.5 text-xs text-slate-500">
        {activeEvidence
          ? `Highlighting phrase: "${activeEvidence}"`
          : 'Hover or click any Confirmed or Unclear card to highlight its exact source phrase here.'}
      </p>
    </section>
  )
}
