import { useState } from 'react'
import { Info } from 'lucide-react'
import { ConfirmedCard, MissingCard, UnclearCard } from './AnalysisFindings'
import ClientQuestionsPanel from './ClientQuestionsPanel'
import DeliverablesChecklist from './DeliverablesChecklist'
import EditableBriefPanel from './EditableBriefPanel'
import OriginalRequestPanel from './OriginalRequestPanel'

export default function ResultsScreen({
  analysis,
  deliverables,
  questions,
  briefDraft,
  onToggleDeliverableComplete,
  onUpdateDeliverableTitle,
  onToggleDeliverableStatus,
  onAddDeliverable,
  onDeleteDeliverable,
  onUpdateQuestion,
  onUpdateQuestionPriority,
  onAddQuestion,
  onDeleteQuestion,
  onChangeBriefOverview,
  onUpdateBriefListItem,
  onRemoveBriefListItem,
  onAddBriefListItem,
  onResetDraft,
}) {
  const [activeEvidence, setActiveEvidence] = useState(null)

  const handleToggleEvidence = (evidence) => {
    setActiveEvidence((prev) => (prev === evidence ? null : evidence))
  }

  return (
    <div>
      {/* Results Header & Summary (slides up on scroll) */}
      <div className="mx-auto max-w-7xl px-4 pb-5 pt-7 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Project Brief Review
            </h1>
            <p className="mt-1 max-w-3xl text-sm text-slate-600 dark:text-slate-400">
              {analysis.project_summary}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800">
              {analysis.confirmed_requirements.length} Confirmed
            </span>
            <span className="rounded-full bg-amber-50 px-3 py-1 text-amber-800 ring-1 ring-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-800">
              {analysis.unclear_requirements.length} Unclear
            </span>
            <span className="rounded-full bg-orange-50 px-3 py-1 text-orange-800 ring-1 ring-orange-200 dark:bg-orange-950/60 dark:text-orange-300 dark:ring-orange-800">
              {analysis.missing_information.length} Missing
            </span>
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-indigo-700 ring-1 ring-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:ring-indigo-800">
              {questions.length} Questions
            </span>
          </div>
        </div>

        {analysis.validation_warnings && analysis.validation_warnings.length > 0 && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400" />
            <div>
              <p className="font-semibold">Backend Evidence Check Adjustments</p>
              <ul className="mt-1 list-disc space-y-0.5 pl-4">
                {analysis.validation_warnings.map((warning, idx) => (
                  <li key={idx}>{warning}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>

      {/* Full-Width Sticky Original Request (sticks to top-0 as header slides up) */}
      <OriginalRequestPanel
        originalRequest={analysis.original_request}
        activeEvidence={activeEvidence}
      />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        {/* Row 1: Confirmed vs Unclear */}
        <div className="grid gap-6 lg:grid-cols-2">
          <ConfirmedCard
            confirmed={analysis.confirmed_requirements}
            onSelectEvidence={setActiveEvidence}
            onToggleEvidence={handleToggleEvidence}
          />
          <UnclearCard
            unclear={analysis.unclear_requirements}
            onSelectEvidence={setActiveEvidence}
            onToggleEvidence={handleToggleEvidence}
          />
        </div>

        {/* Row 2: Missing Decisions vs Client Clarification Questions */}
        <div className="grid gap-6 lg:grid-cols-2">
          <MissingCard missing={analysis.missing_information} />
          <ClientQuestionsPanel
            questions={questions}
            onUpdateQuestion={onUpdateQuestion}
            onUpdatePriority={onUpdateQuestionPriority}
            onAddQuestion={onAddQuestion}
            onDeleteQuestion={onDeleteQuestion}
          />
        </div>

        {/* Row 3: Deliverables Checklist */}
        <DeliverablesChecklist
          deliverables={deliverables}
          onToggleComplete={onToggleDeliverableComplete}
          onUpdateTitle={onUpdateDeliverableTitle}
          onToggleStatus={onToggleDeliverableStatus}
          onAddDeliverable={onAddDeliverable}
          onDeleteDeliverable={onDeleteDeliverable}
        />

        {/* Row 4: Separate Bottom Section — Editable Project Brief */}
        <div className="border-t border-slate-200 pt-6 dark:border-slate-800">
          <EditableBriefPanel
            briefDraft={briefDraft}
            deliverables={deliverables}
            questions={questions}
            onChangeOverview={onChangeBriefOverview}
            onUpdateListItem={onUpdateBriefListItem}
            onRemoveListItem={onRemoveBriefListItem}
            onAddListItem={onAddBriefListItem}
            onResetBrief={onResetDraft}
          />
        </div>
      </main>
    </div>
  )
}
