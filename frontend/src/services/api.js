const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '')

function buildUrl(path) {
  return API_BASE_URL ? `${API_BASE_URL}${path}` : path
}

export async function checkHealth() {
  try {
    const response = await fetch(buildUrl('/api/health'), {
      method: 'GET',
      headers: { Accept: 'application/json' },
    })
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
    response = await fetch(buildUrl('/api/analyze'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ project_request: projectRequest }),
    })
  } catch {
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
