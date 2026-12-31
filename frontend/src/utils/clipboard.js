export async function copyToClipboard(text) {
  if (!text || !text.trim()) {
    return { ok: false, error: 'Nothing to copy.' }
  }

  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text)
      return { ok: true }
    }
  } catch {
    // Fall through to legacy execCommand fallback if Clipboard API is blocked
  }

  try {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.setAttribute('readonly', '')
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    const copied = document.execCommand('copy')
    document.body.removeChild(textarea)
    if (copied) {
      return { ok: true }
    }
    return { ok: false, error: 'Clipboard permission denied. Please copy manually.' }
  } catch {
    return { ok: false, error: 'Clipboard permission denied. Please copy manually.' }
  }
}

export function formatQuestionsAsPlainText(questions) {
  if (!questions || questions.length === 0) {
    return 'No client clarification questions.'
  }
  return questions
    .map((q, index) => {
      const priorityLabel = q.priority === 'high' ? 'High' : 'Medium'
      return `${index + 1}. ${q.question} [${priorityLabel} Priority]`
    })
    .join('\n')
}

export function formatBriefAsPlainText(briefDraft, deliverables, questions) {
  const lines = []

  lines.push('PROJECT BRIEF (DRAFT)')
  lines.push('=====================')
  lines.push('')

  lines.push('A. PROJECT OVERVIEW')
  lines.push(briefDraft.overview?.trim() || 'To be confirmed')
  lines.push('')

  lines.push('B. CONFIRMED SCOPE')
  if (briefDraft.confirmed_scope && briefDraft.confirmed_scope.length > 0) {
    briefDraft.confirmed_scope.forEach((item) => {
      lines.push(`- ${item}`)
    })
  } else {
    lines.push('- No scope items confirmed yet (To be confirmed)')
  }
  lines.push('')

  lines.push('C. DELIVERABLES CHECKLIST')
  if (deliverables && deliverables.length > 0) {
    deliverables.forEach((item) => {
      const box = item.completed ? '[x]' : '[ ]'
      const status = item.status === 'confirmed' ? 'Confirmed' : 'To be confirmed'
      lines.push(`${box} ${item.title} — ${status}`)
    })
  } else {
    lines.push('[ ] Deliverables — To be confirmed')
  }
  lines.push('')

  lines.push('D. CONSTRAINTS AND RESPONSIBILITIES')
  if (
    briefDraft.constraints_and_responsibilities &&
    briefDraft.constraints_and_responsibilities.length > 0
  ) {
    briefDraft.constraints_and_responsibilities.forEach((item) => {
      lines.push(`- ${item}`)
    })
  } else {
    lines.push('- To be confirmed')
  }
  lines.push('')

  lines.push('E. OPEN DECISIONS')
  if (briefDraft.open_decisions && briefDraft.open_decisions.length > 0) {
    briefDraft.open_decisions.forEach((item) => {
      lines.push(`- ${item}`)
    })
  } else {
    lines.push('- None identified')
  }
  lines.push('')

  lines.push('F. CLIENT CLARIFICATION QUESTIONS')
  lines.push(formatQuestionsAsPlainText(questions))

  return lines.join('\n')
}
