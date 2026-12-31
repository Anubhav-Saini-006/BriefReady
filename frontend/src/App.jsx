import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import Header from './components/Header'
import RequestInputScreen from './components/RequestInputScreen'
import ResultsScreen from './components/ResultsScreen'
import { MAX_REQUEST_CHARS, MIN_REQUEST_CHARS } from './constants/validation'
import { analyzeProjectRequest, checkHealth } from './services/api'

const THEME_STORAGE_KEY = 'briefready-theme'

function createCustomId(prefix) {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

function getInitialTheme() {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY)
    if (saved === 'dark' || saved === 'light') {
      return saved
    }
  } catch {
    // Ignore storage access errors
  }
  return 'light'
}

function applyThemeToDom(theme) {
  const isDark = theme === 'dark'
  document.documentElement.classList.toggle('dark', isDark)
  document.body.classList.toggle('dark', isDark)
  document.documentElement.style.colorScheme = theme
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme)
  } catch {
    // Ignore storage access errors
  }
}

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
  const [theme, setTheme] = useState(getInitialTheme)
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
    applyThemeToDom(theme)
    // Pre-warm hosted backend (e.g., Render free tier) when user opens the app
    checkHealth()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleToggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    if (typeof document.startViewTransition !== 'function' || prefersReducedMotion) {
      applyThemeToDom(next)
      setTheme(next)
      return
    }

    const root = document.documentElement
    const radius = Math.ceil(Math.hypot(window.innerWidth / 2, window.innerHeight / 2))
    root.style.setProperty('--theme-radius', `${radius}px`)
    root.classList.remove('theme-to-light', 'theme-to-dark')
    root.classList.add(next === 'light' ? 'theme-to-light' : 'theme-to-dark', 'theme-switching')

    const transition = document.startViewTransition(() => {
      flushSync(() => {
        applyThemeToDom(next)
        setTheme(next)
      })
    })

    transition.ready.finally(() => {
      root.classList.remove('theme-switching')
    })
    transition.finished.finally(() => {
      root.classList.remove('theme-to-light', 'theme-to-dark')
    })
  }

  const handleAnalyze = async () => {
    const trimmed = requestText.trim()
    setValidationError('')
    setErrorMessage('')

    if (!trimmed) {
      setValidationError('Please paste a project request before analyzing.')
      return
    }
    if (trimmed.length < MIN_REQUEST_CHARS) {
      setValidationError(
        `Your request is too short (minimum ${MIN_REQUEST_CHARS} characters). Add a little more detail so BriefReady can review it.`
      )
      return
    }
    if (trimmed.length > MAX_REQUEST_CHARS) {
      setValidationError(
        `Project request exceeds the ${MAX_REQUEST_CHARS.toLocaleString()}-character limit.`
      )
      return
    }

    setIsLoading(true)
    try {
      const result = await analyzeProjectRequest(trimmed)
      setAnalysis(result)
      setDeliverables(cloneDeliverablesFromAnalysis(result))
      setQuestions(cloneQuestionsFromAnalysis(result))
      setBriefDraft(cloneBriefFromAnalysis(result))
      window.scrollTo({ top: 0, behavior: 'smooth' })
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
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleLogoClick = () => {
    if (analysis) {
      handleBackToInput()
    } else {
      window.location.reload()
    }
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
        id: createCustomId('del-custom'),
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
        id: createCustomId('q-custom'),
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
    <div className={theme === 'dark' ? 'dark' : ''}>
      <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
        <Header
          showBackAction={Boolean(analysis)}
          onBackToInput={handleBackToInput}
          onLogoClick={handleLogoClick}
          theme={theme}
          onToggleTheme={handleToggleTheme}
        />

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
    </div>
  )
}
