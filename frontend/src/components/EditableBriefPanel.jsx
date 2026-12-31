import { useEffect, useRef, useState } from 'react'
import { Check, Copy, FileText, Plus, RotateCcw, Trash2 } from 'lucide-react'
import { copyToClipboard, formatBriefAsPlainText } from '../utils/clipboard'

function EditableBulletSection({
  title,
  items,
  placeholder,
  emptyLabel,
  onUpdateItem,
  onRemoveItem,
  onAddItem,
}) {
  const [newItemText, setNewItemText] = useState('')

  const handleAdd = (event) => {
    event.preventDefault()
    const trimmed = newItemText.trim()
    if (!trimmed) return
    onAddItem(trimmed)
    setNewItemText('')
  }

  return (
    <div className="space-y-2">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
        {title}
      </h3>
      {items.length === 0 ? (
        <p className="rounded-lg border border-dashed border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-950/60 dark:text-slate-400">
          {emptyLabel}
        </p>
      ) : (
        <div className="space-y-2">
          {items.map((item, idx) => (
            <div key={`${title}-${idx}`} className="flex items-center gap-2">
              <input
                type="text"
                value={item}
                onChange={(e) => onUpdateItem(idx, e.target.value)}
                className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-1.5 text-sm text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-200 dark:border-slate-700 dark:bg-slate-950/70 dark:text-slate-100 dark:focus:bg-slate-900 dark:focus:ring-indigo-900/50"
              />
              <button
                type="button"
                onClick={() => onRemoveItem(idx)}
                aria-label={`Remove item from ${title}`}
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/50 dark:hover:text-red-400"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      <form onSubmit={handleAdd} className="flex gap-2">
        <input
          type="text"
          value={newItemText}
          onChange={(e) => setNewItemText(e.target.value)}
          placeholder={placeholder}
          className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:ring-indigo-900/50"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          <Plus className="h-3.5 w-3.5" />
          Add
        </button>
      </form>
    </div>
  )
}

export default function EditableBriefPanel({
  briefDraft,
  deliverables,
  questions,
  onChangeOverview,
  onUpdateListItem,
  onRemoveListItem,
  onAddListItem,
  onResetBrief,
}) {
  const [copyStatus, setCopyStatus] = useState(null)
  const copyTimerRef = useRef(null)

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current)
    }
  }, [])

  const handleCopyBrief = async () => {
    const plainText = formatBriefAsPlainText(briefDraft, deliverables, questions)
    const result = await copyToClipboard(plainText)
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current)
    if (result.ok) {
      setCopyStatus({ ok: true, message: 'Entire brief copied to clipboard!' })
    } else {
      setCopyStatus({ ok: false, message: result.error })
    }
    copyTimerRef.current = window.setTimeout(() => setCopyStatus(null), 2500)
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Editable Project Brief
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Edit and copy your final brief draft without altering the verified findings above.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onResetBrief}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Draft
          </button>

          <button
            type="button"
            onClick={handleCopyBrief}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            {copyStatus?.ok ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Copied Brief
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy Entire Brief
              </>
            )}
          </button>
        </div>
      </div>

      {copyStatus && (
        <div
          role="status"
          className={`mb-4 rounded-xl border px-3.5 py-2 text-xs font-medium ${
            copyStatus.ok
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200'
              : 'border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-200'
          }`}
        >
          {copyStatus.message}
        </div>
      )}

      <div className="space-y-6">
        {/* A. Project Overview */}
        <div className="space-y-2">
          <label
            htmlFor="brief-overview-editor"
            className="block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
          >
            A. Project Overview
          </label>
          <textarea
            id="brief-overview-editor"
            rows={3}
            value={briefDraft.overview}
            onChange={(e) => onChangeOverview(e.target.value)}
            className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-sm leading-relaxed text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-200 dark:border-slate-700 dark:bg-slate-950/70 dark:text-slate-100 dark:focus:bg-slate-900 dark:focus:ring-indigo-900/50"
          />
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* B. Confirmed Scope */}
          <EditableBulletSection
            title="B. Confirmed Scope"
            items={briefDraft.confirmed_scope}
            placeholder="Add confirmed scope item..."
            emptyLabel="No scope items confirmed yet (To be confirmed)."
            onUpdateItem={(idx, val) => onUpdateListItem('confirmed_scope', idx, val)}
            onRemoveItem={(idx) => onRemoveListItem('confirmed_scope', idx)}
            onAddItem={(val) => onAddListItem('confirmed_scope', val)}
          />

          {/* C. Deliverables Summary */}
          <div className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              C. Deliverables (Synced from Checklist)
            </h3>
            <ul className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50/60 p-3 text-sm dark:border-slate-800 dark:bg-slate-950/60">
              {deliverables.length === 0 ? (
                <li className="text-xs text-slate-500 dark:text-slate-400">
                  Deliverables — To be confirmed
                </li>
              ) : (
                deliverables.map((d) => (
                  <li
                    key={d.id}
                    className="flex items-center justify-between gap-2 text-slate-700 dark:text-slate-300"
                  >
                    <span
                      className={
                        d.completed ? 'text-slate-400 line-through dark:text-slate-500' : ''
                      }
                    >
                      {d.completed ? '[x]' : '[ ]'} {d.title}
                    </span>
                    <span
                      className={`shrink-0 rounded px-2 py-0.5 text-[11px] font-medium ${
                        d.status === 'confirmed'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/70 dark:text-emerald-200'
                          : 'bg-amber-100 text-amber-800 dark:bg-amber-900/70 dark:text-amber-200'
                      }`}
                    >
                      {d.status === 'confirmed' ? 'Confirmed' : 'To be confirmed'}
                    </span>
                  </li>
                ))
              )}
            </ul>
          </div>

          {/* D. Constraints and Responsibilities */}
          <EditableBulletSection
            title="D. Constraints and Responsibilities"
            items={briefDraft.constraints_and_responsibilities}
            placeholder="Add deadline, budget, or responsibility..."
            emptyLabel="To be confirmed"
            onUpdateItem={(idx, val) =>
              onUpdateListItem('constraints_and_responsibilities', idx, val)
            }
            onRemoveItem={(idx) => onRemoveListItem('constraints_and_responsibilities', idx)}
            onAddItem={(val) => onAddListItem('constraints_and_responsibilities', val)}
          />

          {/* E. Open Decisions */}
          <EditableBulletSection
            title="E. Open Decisions"
            items={briefDraft.open_decisions}
            placeholder="Add unresolved decision..."
            emptyLabel="No open decisions listed."
            onUpdateItem={(idx, val) => onUpdateListItem('open_decisions', idx, val)}
            onRemoveItem={(idx) => onRemoveListItem('open_decisions', idx)}
            onAddItem={(val) => onAddListItem('open_decisions', val)}
          />
        </div>
      </div>
    </section>
  )
}
