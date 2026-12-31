import { useEffect, useRef, useState } from 'react'
import { Check, Copy, MessageSquareQuote, Plus, Trash2 } from 'lucide-react'
import { copyToClipboard, formatQuestionsAsPlainText } from '../utils/clipboard'

export default function ClientQuestionsPanel({
  questions,
  onUpdateQuestion,
  onUpdatePriority,
  onAddQuestion,
  onDeleteQuestion,
}) {
  const [newQuestion, setNewQuestion] = useState('')
  const [newPriority, setNewPriority] = useState('high')
  const [copiedId, setCopiedId] = useState(null)
  const [copyAllStatus, setCopyAllStatus] = useState(null)
  const copyOneTimerRef = useRef(null)
  const copyAllTimerRef = useRef(null)

  useEffect(() => {
    return () => {
      if (copyOneTimerRef.current) window.clearTimeout(copyOneTimerRef.current)
      if (copyAllTimerRef.current) window.clearTimeout(copyAllTimerRef.current)
    }
  }, [])

  const handleCopyOne = async (item) => {
    const res = await copyToClipboard(item.question)
    if (copyOneTimerRef.current) window.clearTimeout(copyOneTimerRef.current)
    if (res.ok) {
      setCopiedId(item.id)
      copyOneTimerRef.current = window.setTimeout(() => setCopiedId(null), 2000)
    } else {
      if (copyAllTimerRef.current) window.clearTimeout(copyAllTimerRef.current)
      setCopyAllStatus({ ok: false, message: res.error })
      copyAllTimerRef.current = window.setTimeout(() => setCopyAllStatus(null), 2500)
    }
  }

  const handleCopyAll = async () => {
    const text = formatQuestionsAsPlainText(questions)
    const res = await copyToClipboard(text)
    if (copyAllTimerRef.current) window.clearTimeout(copyAllTimerRef.current)
    if (res.ok) {
      setCopyAllStatus({ ok: true, message: 'All questions copied!' })
    } else {
      setCopyAllStatus({ ok: false, message: res.error })
    }
    copyAllTimerRef.current = window.setTimeout(() => setCopyAllStatus(null), 2500)
  }

  const handleAdd = (event) => {
    event.preventDefault()
    const trimmed = newQuestion.trim()
    if (!trimmed) return
    onAddQuestion(trimmed, newPriority)
    setNewQuestion('')
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <MessageSquareQuote className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Client Clarification Questions
          </h2>
        </div>

        <button
          type="button"
          onClick={handleCopyAll}
          disabled={questions.length === 0}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          {copyAllStatus?.ok ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              Copied All
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              Copy All Questions
            </>
          )}
        </button>
      </div>

      {copyAllStatus && !copyAllStatus.ok && (
        <p className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
          {copyAllStatus.message}
        </p>
      )}

      <div className="space-y-2.5">
        {questions.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-950/60 dark:text-slate-400">
            No open questions needed right now. You can add custom questions below.
          </p>
        ) : (
          questions.map((item, idx) => {
            const isHigh = item.priority === 'high'
            return (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/60"
              >
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Q{idx + 1}
                    </span>
                    <select
                      value={item.priority}
                      onChange={(e) => onUpdatePriority(item.id, e.target.value)}
                      aria-label={`Priority for question ${idx + 1}`}
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold focus:outline-none ${
                        isHigh
                          ? 'bg-rose-100 text-rose-800 dark:bg-rose-900/70 dark:text-rose-200'
                          : 'bg-sky-100 text-sky-800 dark:bg-sky-900/70 dark:text-sky-200'
                      }`}
                    >
                      <option value="high">High Priority</option>
                      <option value="medium">Medium Priority</option>
                    </select>
                    {item.related_to && (
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        Topic: {item.related_to}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleCopyOne(item)}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                    >
                      {copiedId === item.id ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          Copy
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteQuestion(item.id)}
                      aria-label={`Delete question ${idx + 1}`}
                      className="rounded-md p-1 text-slate-400 transition hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/50 dark:hover:text-red-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <textarea
                  rows={2}
                  value={item.question}
                  onChange={(e) => onUpdateQuestion(item.id, e.target.value)}
                  aria-label={`Edit question ${idx + 1}`}
                  className="w-full resize-y rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:ring-indigo-900/50"
                />
              </div>
            )
          })
        )}
      </div>

      <form
        onSubmit={handleAdd}
        className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4 dark:border-slate-800"
      >
        <input
          type="text"
          value={newQuestion}
          onChange={(e) => setNewQuestion(e.target.value)}
          placeholder="Add a clarification question..."
          className="min-w-[200px] flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:ring-indigo-900/50"
        />
        <select
          value={newPriority}
          onChange={(e) => setNewPriority(e.target.value)}
          aria-label="New question priority"
          className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          <option value="high">High Priority</option>
          <option value="medium">Medium Priority</option>
        </select>
        <button
          type="submit"
          className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-700"
        >
          <Plus className="h-3.5 w-3.5" />
          Add
        </button>
      </form>
    </section>
  )
}
