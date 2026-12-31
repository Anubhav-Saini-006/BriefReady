import { useState } from 'react'
import { Info, ShieldCheck } from 'lucide-react'
import AnalysisFindings from './AnalysisFindings'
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

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Results Header & Summary */}
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Project Brief Review
          </h1>
          <p className="mt-1 max-w-3xl text-sm text-slate-600">{analysis.project_summary}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-emerald-700 ring-1 ring-emerald-200">
            {analysis.confirmed_requirements.length} Confirmed
          </span>
          <span className="rounded-full bg-amber-50 px-3 py-1 text-amber-800 ring-1 ring-amber-200">
            {analysis.unclear_requirements.length} Unclear
          </span>
          <span className="rounded-full bg-orange-50 px-3 py-1 text-orange-800 ring-1 ring-orange-200">
            {analysis.missing_information.length} Missing
          </span>
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-indigo-700 ring-1 ring-indigo-200">
            {questions.length} Questions
          </span>
        </div>
      </div>

      {/* Human Oversight Notice */}
      <div className="mb-6 flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600 shadow-sm">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
        <p>
          <span className="font-semibold text-slate-800">Human review required:</span> This brief
          is an AI-assisted draft ({analysis.model_used}). Unresolved items remain marked as{' '}
          <span className="font-medium text-slate-800">To be confirmed</span>—verify all details
          before sharing with your client.
        </p>
      </div>

      {analysis.validation_warnings && analysis.validation_warnings.length > 0 && (
        <div className="mb-6 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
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

      {/* Main Two-Column Responsive Layout */}
      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left Column: Original Request & Structured Findings */}
        <div className="space-y-6 lg:col-span-6">
          <OriginalRequestPanel
            originalRequest={analysis.original_request}
            activeEvidence={activeEvidence}
          />
          <AnalysisFindings
            confirmed={analysis.confirmed_requirements}
            unclear={analysis.unclear_requirements}
            missing={analysis.missing_information}
            onSelectEvidence={setActiveEvidence}
          />
        </div>

        {/* Right Column: Deliverables, Questions, Editable Brief */}
        <div className="space-y-6 lg:col-span-6">
          <DeliverablesChecklist
            deliverables={deliverables}
            onToggleComplete={onToggleDeliverableComplete}
            onUpdateTitle={onUpdateDeliverableTitle}
            onToggleStatus={onToggleDeliverableStatus}
            onAddDeliverable={onAddDeliverable}
            onDeleteDeliverable={onDeleteDeliverable}
          />

          <ClientQuestionsPanel
            questions={questions}
            onUpdateQuestion={onUpdateQuestion}
            onUpdatePriority={onUpdateQuestionPriority}
            onAddQuestion={onAddQuestion}
            onDeleteQuestion={onDeleteQuestion}
          />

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
      </div>
    </main>
  )
}
