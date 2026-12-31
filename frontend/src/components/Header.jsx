import { FileCheck2, ArrowLeft } from 'lucide-react'

export default function Header({ showBackAction, onBackToInput }) {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm">
            <FileCheck2 className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold tracking-tight text-slate-900">BriefReady</span>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                V1
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Turn vague requests into clear project briefs.
            </p>
          </div>
        </div>

        {showBackAction && (
          <button
            type="button"
            onClick={onBackToInput}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <ArrowLeft className="h-4 w-4" />
            New Analysis
          </button>
        )}
      </div>
    </header>
  )
}
