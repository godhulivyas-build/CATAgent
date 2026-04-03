import type { UserProfile } from '../types'

/** Deterministic-ish pseudo noise from date string */
function hashDay(s: string): number {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h << 5) - h + s.charCodeAt(i)
  return Math.abs(h)
}

export function simulateTodayMetrics(dateKey: string, profile: UserProfile | null) {
  const h = hashDay(dateKey)
  const baseMin = profile?.workingProfessional ? 45 + (h % 25) : 60 + (h % 50)
  const q = 8 + (h % 14)
  return {
    studyMinutes: Math.min(baseMin, profile?.dailyMinutes ?? 120),
    questionsAttempted: q,
  }
}

export type PlanItem = {
  section: 'Quant' | 'VARC' | 'LRDI'
  task: string
  reason: string
  minutes: number
}

export function buildTodaysPlan(profile: UserProfile | null, liteRecovery: boolean): PlanItem[] {
  const cap = profile?.workingProfessional ? Math.min(60, profile.dailyMinutes) : profile?.dailyMinutes ?? 120
  const mult = liteRecovery ? 0.55 : 1
  const level = profile?.level ?? 'intermediate'

  const quantM = Math.round((cap * 0.38) * mult)
  const varcM = Math.round((cap * 0.32) * mult)
  const lrdiM = Math.max(15, cap - quantM - varcM)

  const quantTask =
    level === 'beginner'
      ? 'Number system drills + 10 arithmetic questions'
      : level === 'advanced'
        ? 'Advanced DI + mixed quant timed set'
        : 'Arithmetic + algebra practice set'

  const varcTask =
    level === 'beginner'
      ? '1 RC passage + para-jumble basics'
      : '2 RC passages + summary exercise'

  const lrdiTask =
    level === 'beginner'
      ? '1 set arrangement puzzle'
      : level === 'advanced'
        ? '3-set LR marathon + 1 DI caselet'
        : '2-set LR + 1 DI caselet'

  return [
    {
      section: 'Quant',
      task: quantTask,
      reason: 'High-weight topic; strong score leverage',
      minutes: quantM,
    },
    {
      section: 'VARC',
      task: varcTask,
      reason: profile?.workingProfessional ? 'Shorter focus block for weeknights' : 'Daily reading habit matters',
      minutes: varcM,
    },
    {
      section: 'LRDI',
      task: lrdiTask,
      reason: 'Most students plateau here—timed reps help',
      minutes: lrdiM,
    },
  ]
}

export function suggestMockDay(): string {
  return 'Sun'
}

export function voiceReply(
  question: string,
  profile: UserProfile | null,
  missedYesterday: boolean,
): string {
  const q = question.toLowerCase()
  if (q.includes('focus') || q.includes('today')) {
    if (missedYesterday) {
      return 'Focus on Quant and LRDI today—you had lighter activity yesterday. Keep VARC to one tight RC block.'
    }
    if (profile?.workingProfessional) {
      return 'On your Lite Plan, start with 25 min Quant, then LRDI. Finish with a short VARC drill if energy allows.'
    }
    return 'Prioritize Quant fundamentals and one LRDI set today, then cap with VARC reading.'
  }
  if (q.includes('mock') || q.includes('test')) {
    return `Schedule a full mock this ${suggestMockDay()} morning if possible—your calendar has a gentle slot suggestion.`
  }
  if (q.includes('time') || q.includes('busy')) {
    return 'Use 25-minute Pomodoros only. Skip lengthier theory; do timed question blocks that match your available window.'
  }
  return 'Stay with your auto-adjusted plan. Short, consistent blocks beat occasional marathon sessions.'
}
