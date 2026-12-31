import { AlertCircle, Loader2, Sparkles, Trash2 } from 'lucide-react'
import { MAX_REQUEST_CHARS, MIN_REQUEST_CHARS } from '../constants/validation'

const EXAMPLE_REQUESTS = [
  {
    label: 'Ecommerce Request (Sample)',
    text: 'I need an ecommerce website for my clothing brand. Make it modern and mobile friendly. I want it done ASAP.',
  },
  {
    label: 'Vague Request',
    text: 'Build a modern website quickly.',
  },
  {
    label: 'Detailed Portfolio',
    text: 'Create a three-page portfolio website with Home, About and Contact pages. Use a blue and white colour scheme. I will provide all text and images. Complete it by 20 February.',
  },
  {
    label: 'Conflicting Scope',
    text: 'Build a one-page website with five separate pages.',
  },
]

export default function RequestInputScreen({
  requestText,
  onChangeText,
  onAnalyze,
  isLoading,
  errorMessage,
  validationError,
  onClearError,
}) {
  const charCount = requestText.length
  const isOverLimit = charCount > MAX_REQUEST_CHARS

  const handleLoadExample = (text) => {
    onChangeText(text)
    onClearError()
  }

  const handleClear = () => {
    onChangeText('')
    onClearError()
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    onAnalyze()
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <section className="mb-8 text-center">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-4xl">
          Turn unclear project requests into clear project briefs.
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-base text-slate-600 dark:text-slate-400">
          Understand what&apos;s confirmed, discover what&apos;s missing and ask the right questions
          before work begins.
        </p>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-7">
        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="project-request-input"
              className="text-sm font-semibold text-slate-800 dark:text-slate-200"
            >
              Client Project Request
            </label>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs text-slate-500 dark:text-slate-400">Try example:</span>
              {EXAMPLE_REQUESTS.map((example) => (
                <button
                  key={example.label}
                  type="button"
                  disabled={isLoading}
                  onClick={() => handleLoadExample(example.text)}
                  className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-indigo-500/60 dark:hover:bg-indigo-950/60 dark:hover:text-indigo-300"
                >
                  {example.label}
                </button>
              ))}
            </div>
          </div>

          <textarea
            id="project-request-input"
            rows={8}
            value={requestText}
            onChange={(e) => {
              onChangeText(e.target.value)
              if (validationError || errorMessage) onClearError()
            }}
            disabled={isLoading}
            placeholder="Example: I need an ecommerce website for my clothing brand. Make it modern and mobile friendly. I want it done ASAP..."
            className={`w-full resize-y rounded-xl border bg-slate-50/60 p-4 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 dark:bg-slate-950/60 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-slate-950 ${
              isOverLimit || validationError
                ? 'border-red-300 focus:border-red-500 focus:ring-red-200 dark:border-red-700 dark:focus:ring-red-900/50'
                : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-200 dark:border-slate-700 dark:focus:border-indigo-400 dark:focus:ring-indigo-900/50'
            } disabled:cursor-not-allowed disabled:opacity-60`}
          />

          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span
              className={
                isOverLimit
                  ? 'font-medium text-red-600 dark:text-red-400'
                  : 'text-slate-500 dark:text-slate-400'
              }
            >
              {charCount.toLocaleString()} / {MAX_REQUEST_CHARS.toLocaleString()} characters
              {charCount > 0 &&
                charCount < MIN_REQUEST_CHARS &&
                ` (minimum ${MIN_REQUEST_CHARS} characters)`}
            </span>
            <span className="text-slate-400 dark:text-slate-500">
              Original wording is preserved for verification.
            </span>
          </div>

          {(validationError || errorMessage) && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800 dark:border-red-900/70 dark:bg-red-950/40 dark:text-red-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
              <div>
                <p className="font-medium">{validationError ? 'Check your input' : 'Analysis failed'}</p>
                <p className="mt-0.5 text-red-700 dark:text-red-300">
                  {validationError || errorMessage}
                </p>
              </div>
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={handleClear}
              disabled={isLoading || requestText.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              <Trash2 className="h-4 w-4" />
              Clear Input
            </button>

            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 dark:focus:ring-offset-slate-900"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Analysing Request...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Analyse Request
                </>
              )}
            </button>
          </div>
        </form>
      </section>

      <section className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <span className="inline-block rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
            Confirmed
          </span>
          <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            Only explicitly stated requirements backed by an exact quote from the client&apos;s text.
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <span className="inline-block rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
            Unclear &amp; Conflicts
          </span>
          <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            Flags vague terms like &ldquo;modern&rdquo; or &ldquo;ASAP&rdquo; and contradicting requirements.
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <span className="inline-block rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-semibold text-orange-700 dark:bg-orange-950/60 dark:text-orange-300">
            Missing Decisions
          </span>
          <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            Surfaces unresolved scope, timeline, or ownership questions without guessing answers.
          </p>
        </div>
      </section>
    </main>
  )
}
