export function todayKey(): string {
  return new Date().toISOString().slice(0, 10)
}

export function daysSince(iso: string): number {
  const then = new Date(iso).getTime()
  const now = Date.now()
  return Math.floor((now - then) / (1000 * 60 * 60 * 24))
}

/** Monday = 0 … Sunday = 6 for current week display */
export function weekDayIndexMon0(d: Date): number {
  const js = d.getDay()
  return js === 0 ? 6 : js - 1
}

export function startOfWeekMonday(d: Date): Date {
  const copy = new Date(d)
  const idx = weekDayIndexMon0(copy)
  copy.setDate(copy.getDate() - idx)
  copy.setHours(0, 0, 0, 0)
  return copy
}

const LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export function weekLabels(): string[] {
  return LABELS
}
