import { useState } from 'react'
import { CheckSquare, Plus, Trash2 } from 'lucide-react'

export default function DeliverablesChecklist({
  deliverables,
  onToggleComplete,
  onUpdateTitle,
  onToggleStatus,
  onAddDeliverable,
  onDeleteDeliverable,
}) {
  const [newTitle, setNewTitle] = useState('')
  const [newStatus, setNewStatus] = useState('to_be_confirmed')

  const handleAdd = (event) => {
    event.preventDefault()
    const trimmed = newTitle.trim()
    if (!trimmed) return
    onAddDeliverable(trimmed, newStatus)
    setNewTitle('')
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <CheckSquare className="h-5 w-5 text-indigo-600" />
          <h2 className="text-base font-semibold text-slate-900">Deliverables Checklist</h2>
        </div>
        <span className="text-xs text-slate-500">
          {deliverables.filter((d) => d.completed).length} of {deliverables.length} checked
        </span>
      </div>

      <div className="space-y-2.5">
        {deliverables.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
            No deliverables added yet. Add checklist items below.
          </p>
        ) : (
          deliverables.map((item) => {
            const isConfirmed = item.status === 'confirmed'
            return (
              <div
                key={item.id}
                className="flex flex-wrap items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/60 p-2.5 sm:flex-nowrap"
              >
                <input
                  type="checkbox"
                  checked={Boolean(item.completed)}
                  onChange={() => onToggleComplete(item.id)}
                  aria-label={`Mark ${item.title} complete`}
                  className="h-4 w-4 shrink-0 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />

                <input
                  type="text"
                  value={item.title}
                  onChange={(e) => onUpdateTitle(item.id, e.target.value)}
                  aria-label="Deliverable title"
                  className={`min-w-0 flex-1 rounded-lg border border-transparent bg-transparent px-2 py-1 text-sm focus:border-slate-300 focus:bg-white focus:outline-none ${
                    item.completed ? 'text-slate-400 line-through' : 'text-slate-800'
                  }`}
                />

                <button
                  type="button"
                  onClick={() => onToggleStatus(item.id)}
                  title="Click to switch status between Confirmed and To be confirmed"
                  className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                    isConfirmed
                      ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                      : 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                  }`}
                >
                  {isConfirmed ? 'Confirmed' : 'To be confirmed'}
                </button>

                <button
                  type="button"
                  onClick={() => onDeleteDeliverable(item.id)}
                  aria-label={`Remove ${item.title}`}
                  className="rounded-lg p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            )
          })
        )}
      </div>

      <form onSubmit={handleAdd} className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
        <input
          type="text"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="Add deliverable or checklist item..."
          className="min-w-[200px] flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
        />
        <select
          value={newStatus}
          onChange={(e) => setNewStatus(e.target.value)}
          aria-label="New deliverable status"
          className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
        >
          <option value="to_be_confirmed">To be confirmed</option>
          <option value="confirmed">Confirmed</option>
        </select>
        <button
          type="submit"
          className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
        >
          <Plus className="h-3.5 w-3.5" />
          Add
        </button>
      </form>
    </section>
  )
}
