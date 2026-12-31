const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '')
const HEALTH_TIMEOUT_MS = 15000
const ANALYZE_TIMEOUT_MS = 65000

function buildUrl(path) {
  return API_BASE_URL ? `${API_BASE_URL}${path}` : path
}

async function fetchWithTimeout(url, options, timeoutMs) {
  const controller = new AbortController()
  const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs)
  try {
    return await fetch(url, { ...options, signal: controller.signal })
  } finally {
    window.clearTimeout(timeoutId)
  }
}

export async function checkHealth() {
  try {
    const response = await fetchWithTimeout(
      buildUrl('/api/health'),
      {
        method: 'GET',
        headers: { Accept: 'application/json' },
      },
      HEALTH_TIMEOUT_MS
    )
    if (!response.ok) {
      return { ok: false, groq_configured: false }
    }
    const data = await response.json()
    return { ok: true, ...data }
  } catch {
    return { ok: false, groq_configured: false }
  }
}

export async function analyzeProjectRequest(projectRequest) {
  let response
  try {
    response = await fetchWithTimeout(
      buildUrl('/api/analyze'),
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ project_request: projectRequest }),
      },
      ANALYZE_TIMEOUT_MS
    )
  } catch (err) {
    if (err?.name === 'AbortError') {
      throw new Error(
        'The analysis request timed out. If the backend server is waking up, please wait a few seconds and try again.'
      )
    }
    throw new Error(
      'Unable to reach the BriefReady backend server. Make sure the FastAPI server is running and try again.'
    )
  }

  let payload = null
  try {
    payload = await response.json()
  } catch {
    payload = null
  }

  if (!response.ok) {
    const message =
      (payload && (payload.detail || payload.message)) ||
      `Analysis failed with status ${response.status}. Please try again.`
    throw new Error(typeof message === 'string' ? message : 'Analysis failed. Please try again.')
  }

  if (!payload || typeof payload !== 'object' || !payload.brief) {
    throw new Error('Received an unexpected response from the backend. Please try again.')
  }

  return payload
}
