import { AlertTriangle, CheckCircle2, HelpCircle, ShieldAlert } from 'lucide-react'

const CATEGORY_LABELS = {
  deliverable: 'Deliverable',
  feature: 'Feature',
  constraint: 'Constraint',
  date: 'Date / Timeline',
  responsibility: 'Responsibility',
  context: 'Context',
  other: 'Requirement',
}

export function ConfirmedCard({ confirmed, onSelectEvidence, onToggleEvidence }) {
  return (
    <section className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Confirmed Requirements
          </h2>
        </div>
        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800">
          {confirmed.length} Confirmed
        </span>
      </div>

      {confirmed.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-950/60 dark:text-slate-400">
          No requirements were explicitly confirmed without ambiguity in the request.
        </p>
      ) : (
        <div className="space-y-3">
          {confirmed.map((item) => (
            <div
              key={item.id}
              onMouseEnter={() => onSelectEvidence(item.evidence)}
              onMouseLeave={() => onSelectEvidence(null)}
              onClick={() => onToggleEvidence(item.evidence)}
              className="cursor-pointer rounded-xl border border-emerald-200/80 bg-emerald-50/30 p-4 transition hover:border-emerald-300 hover:bg-emerald-50/60 dark:border-emerald-900/70 dark:bg-emerald-950/20 dark:hover:border-emerald-700 dark:hover:bg-emerald-950/40"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {item.title}
                </h3>
                <div className="flex items-center gap-1.5">
                  <span className="rounded-md bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600 ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700">
                    {CATEGORY_LABELS[item.category] || 'Requirement'}
                  </span>
                  <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 dark:bg-emerald-900/70 dark:text-emerald-200">
                    Confirmed
                  </span>
                </div>
              </div>
              <p className="mt-1.5 text-sm text-slate-700 dark:text-slate-300">
                {item.description}
              </p>
              <div className="mt-2.5 rounded-lg bg-white px-3 py-1.5 text-xs text-slate-600 ring-1 ring-emerald-200/70 dark:bg-slate-950 dark:text-slate-300 dark:ring-emerald-900/60">
                <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                  Evidence:
                </span>{' '}
                <span className="italic">&ldquo;{item.evidence}&rdquo;</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

export function UnclearCard({ unclear, onSelectEvidence, onToggleEvidence }) {
  return (
    <section className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400" />
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Unclear Wording &amp; Conflicts
          </h2>
        </div>
        <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800 ring-1 ring-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-800">
          {unclear.length} Unclear
        </span>
      </div>

      {unclear.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-950/60 dark:text-slate-400">
          No vague wording or conflicting statements detected.
        </p>
      ) : (
        <div className="space-y-3">
          {unclear.map((item) => {
            const isConflict = item.kind === 'conflict'
            return (
              <div
                key={item.id}
                onMouseEnter={() => onSelectEvidence(item.evidence)}
                onMouseLeave={() => onSelectEvidence(null)}
                onClick={() => onToggleEvidence(item.evidence)}
                className={`cursor-pointer rounded-xl border p-4 transition ${
                  isConflict
                    ? 'border-rose-200 bg-rose-50/40 hover:border-rose-300 dark:border-rose-900/70 dark:bg-rose-950/20 dark:hover:border-rose-700'
                    : 'border-amber-200/80 bg-amber-50/30 hover:border-amber-300 hover:bg-amber-50/60 dark:border-amber-900/70 dark:bg-amber-950/20 dark:hover:border-amber-700 dark:hover:bg-amber-950/40'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {isConflict && (
                      <ShieldAlert className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                    )}
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {item.title}
                    </h3>
                  </div>
                  <span
                    className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                      isConflict
                        ? 'bg-rose-100 text-rose-800 dark:bg-rose-900/70 dark:text-rose-200'
                        : 'bg-amber-100 text-amber-800 dark:bg-amber-900/70 dark:text-amber-200'
                    }`}
                  >
                    {isConflict ? 'Conflict' : 'Unclear'}
                  </span>
                </div>

                <div className="mt-2 rounded-lg bg-white px-3 py-1.5 text-xs text-slate-600 ring-1 ring-amber-200/70 dark:bg-slate-950 dark:text-slate-300 dark:ring-amber-900/60">
                  <span className="font-semibold text-amber-800 dark:text-amber-400">
                    Evidence:
                  </span>{' '}
                  <span className="italic">&ldquo;{item.evidence}&rdquo;</span>
                </div>

                <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">
                  <span className="font-medium text-slate-900 dark:text-slate-100">
                    Why it needs clarity:{' '}
                  </span>
                  {item.reason}
                </p>
                <p className="mt-1.5 text-xs font-medium text-indigo-700 dark:text-indigo-400">
                  Suggested question: {item.question}
                </p>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}

export function MissingCard({ missing }) {
  return (
    <section className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <HelpCircle className="h-5 w-5 text-orange-600 dark:text-orange-400" />
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Missing Decisions
          </h2>
        </div>
        <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-semibold text-orange-800 ring-1 ring-orange-200 dark:bg-orange-950/60 dark:text-orange-300 dark:ring-orange-800">
          {missing.length} Missing
        </span>
      </div>

      {missing.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-950/60 dark:text-slate-400">
          No critical project decisions appear missing from the request.
        </p>
      ) : (
        <div className="space-y-3">
          {missing.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-orange-200/80 bg-orange-50/30 p-4 dark:border-orange-900/70 dark:bg-orange-950/20"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {item.title}
                </h3>
                <span className="rounded-md bg-orange-100 px-2 py-0.5 text-[11px] font-semibold text-orange-800 dark:bg-orange-900/70 dark:text-orange-200">
                  Missing
                </span>
              </div>
              <p className="mt-1.5 text-sm text-slate-700 dark:text-slate-300">
                <span className="font-medium text-slate-900 dark:text-slate-100">
                  Why it matters:{' '}
                </span>
                {item.reason}
              </p>
              <p className="mt-1.5 text-xs font-medium text-indigo-700 dark:text-indigo-400">
                Suggested question: {item.question}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
