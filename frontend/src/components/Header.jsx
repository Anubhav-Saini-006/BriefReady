import { ArrowLeft, FileCheck2, Moon, Sun } from 'lucide-react'

export default function Header({
  showBackAction,
  onBackToInput,
  onLogoClick,
  theme,
  onToggleTheme,
}) {
  return (
    <header className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onLogoClick}
          title={showBackAction ? 'Go to home page' : 'Refresh home page'}
          className="group flex items-center gap-3 rounded-lg text-left focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm transition group-hover:bg-indigo-700">
            <FileCheck2 className="h-5 w-5" />
          </div>
          <div>
            <span className="block text-lg font-bold tracking-tight text-slate-900 transition group-hover:text-indigo-600 dark:text-slate-100 dark:group-hover:text-indigo-400">
              BriefReady
            </span>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Turn vague requests into clear project briefs.
            </p>
          </div>
        </button>

        <div className="flex items-center gap-2.5">
          {showBackAction && (
            <button
              type="button"
              onClick={onBackToInput}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <ArrowLeft className="h-4 w-4" />
              New Analysis
            </button>
          )}

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-amber-300 dark:hover:bg-slate-700"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </header>
  )
}
