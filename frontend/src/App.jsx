import { useEffect, useState } from 'react'
import Header from './components/Header'
import RequestInputScreen from './components/RequestInputScreen'
import ResultsScreen from './components/ResultsScreen'
import { analyzeProjectRequest, checkHealth } from './services/api'

const MIN_CHARS = 10
const MAX_CHARS = 10000

function cloneBriefFromAnalysis(analysis) {
  return {
    overview: analysis.brief.overview || '',
    confirmed_scope: [...(analysis.brief.confirmed_scope || [])],
    constraints_and_responsibilities: [
      ...(analysis.brief.constraints_and_responsibilities || []),
    ],
    open_decisions: [...(analysis.brief.open_decisions || [])],
  }
}

function cloneDeliverablesFromAnalysis(analysis) {
  return (analysis.deliverables || []).map((item) => ({
    ...item,
    completed: false,
  }))
}

function cloneQuestionsFromAnalysis(analysis) {
  return (analysis.client_questions || []).map((q) => ({ ...q }))
}

export default function App() {
  const [requestText, setRequestText] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [validationError, setValidationError] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [analysis, setAnalysis] = useState(null)

  // Editable draft state kept separate from immutable `analysis`
  const [deliverables, setDeliverables] = useState([])
  const [questions, setQuestions] = useState([])
  const [briefDraft, setBriefDraft] = useState(null)

  useEffect(() => {
    // Pre-warm hosted backend (e.g., Render free tier) when user opens the app
    checkHealth()
  }, [])

  const handleAnalyze = async () => {
    const trimmed = requestText.trim()
    setValidationError('')
    setErrorMessage('')

    if (!trimmed) {
      setValidationError('Please paste a project request before analyzing.')
      return
    }
    if (trimmed.length < MIN_CHARS) {
      setValidationError(
        `Your request is too short (minimum ${MIN_CHARS} characters). Add a little more detail so BriefReady can review it.`
      )
      return
    }
    if (trimmed.length > MAX_CHARS) {
      setValidationError(`Project request exceeds the ${MAX_CHARS.toLocaleString()}-character limit.`)
      return
    }

    setIsLoading(true)
    try {
      const result = await analyzeProjectRequest(trimmed)
      setAnalysis(result)
      setDeliverables(cloneDeliverablesFromAnalysis(result))
      setQuestions(cloneQuestionsFromAnalysis(result))
      setBriefDraft(cloneBriefFromAnalysis(result))
    } catch (err) {
      setErrorMessage(err.message || 'Analysis failed. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleBackToInput = () => {
    setAnalysis(null)
    setErrorMessage('')
    setValidationError('')
  }

  const handleResetDraft = () => {
    if (!analysis) return
    setDeliverables(cloneDeliverablesFromAnalysis(analysis))
    setQuestions(cloneQuestionsFromAnalysis(analysis))
    setBriefDraft(cloneBriefFromAnalysis(analysis))
  }

  // Deliverables handlers
  const handleToggleDeliverableComplete = (id) => {
    setDeliverables((prev) =>
      prev.map((item) => (item.id === id ? { ...item, completed: !item.completed } : item))
    )
  }

  const handleUpdateDeliverableTitle = (id, title) => {
    setDeliverables((prev) => prev.map((item) => (item.id === id ? { ...item, title } : item)))
  }

  const handleToggleDeliverableStatus = (id) => {
    setDeliverables((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status: item.status === 'confirmed' ? 'to_be_confirmed' : 'confirmed',
            }
          : item
      )
    )
  }

  const handleAddDeliverable = (title, status) => {
    setDeliverables((prev) => [
      ...prev,
      {
        id: `del-custom-${Date.now()}`,
        title,
        status,
        completed: false,
      },
    ])
  }

  const handleDeleteDeliverable = (id) => {
    setDeliverables((prev) => prev.filter((item) => item.id !== id))
  }

  // Questions handlers
  const handleUpdateQuestion = (id, question) => {
    setQuestions((prev) => prev.map((item) => (item.id === id ? { ...item, question } : item)))
  }

  const handleUpdateQuestionPriority = (id, priority) => {
    setQuestions((prev) => prev.map((item) => (item.id === id ? { ...item, priority } : item)))
  }

  const handleAddQuestion = (question, priority) => {
    setQuestions((prev) => [
      ...prev,
      {
        id: `q-custom-${Date.now()}`,
        question,
        priority,
        related_to: 'Custom',
      },
    ])
  }

  const handleDeleteQuestion = (id) => {
    setQuestions((prev) => prev.filter((item) => item.id !== id))
  }

  // Brief draft handlers
  const handleChangeBriefOverview = (overview) => {
    setBriefDraft((prev) => ({ ...prev, overview }))
  }

  const handleUpdateBriefListItem = (field, index, value) => {
    setBriefDraft((prev) => ({
      ...prev,
      [field]: prev[field].map((item, i) => (i === index ? value : item)),
    }))
  }

  const handleRemoveBriefListItem = (field, index) => {
    setBriefDraft((prev) => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index),
    }))
  }

  const handleAddBriefListItem = (field, value) => {
    setBriefDraft((prev) => ({
      ...prev,
      [field]: [...prev[field], value],
    }))
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Header showBackAction={Boolean(analysis)} onBackToInput={handleBackToInput} />

      {analysis && briefDraft ? (
        <ResultsScreen
          analysis={analysis}
          deliverables={deliverables}
          questions={questions}
          briefDraft={briefDraft}
          onToggleDeliverableComplete={handleToggleDeliverableComplete}
          onUpdateDeliverableTitle={handleUpdateDeliverableTitle}
          onToggleDeliverableStatus={handleToggleDeliverableStatus}
          onAddDeliverable={handleAddDeliverable}
          onDeleteDeliverable={handleDeleteDeliverable}
          onUpdateQuestion={handleUpdateQuestion}
          onUpdateQuestionPriority={handleUpdateQuestionPriority}
          onAddQuestion={handleAddQuestion}
          onDeleteQuestion={handleDeleteQuestion}
          onChangeBriefOverview={handleChangeBriefOverview}
          onUpdateBriefListItem={handleUpdateBriefListItem}
          onRemoveBriefListItem={handleRemoveBriefListItem}
          onAddBriefListItem={handleAddBriefListItem}
          onResetDraft={handleResetDraft}
        />
      ) : (
        <RequestInputScreen
          requestText={requestText}
          onChangeText={setRequestText}
          onAnalyze={handleAnalyze}
          isLoading={isLoading}
          errorMessage={errorMessage}
          validationError={validationError}
          onClearError={() => {
            setValidationError('')
            setErrorMessage('')
          }}
        />
      )}
    </div>
  )
}
