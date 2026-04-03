import type {
  AppState,
  DayActivity,
  ScheduledItem,
  TestResult,
  UploadRecord,
  UserProfile,
} from '../types'

const KEY = 'optima-learn-v1'

const defaultProfile: UserProfile = {
  targetYear: new Date().getFullYear() + 1,
  dailyMinutes: 120,
  level: 'intermediate',
  workingProfessional: false,
  onboardingComplete: false,
  lastActiveAt: new Date().toISOString(),
}

function loadRaw(): Partial<AppState> {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return {}
    return JSON.parse(raw) as Partial<AppState>
  } catch {
    return {}
  }
}

export function loadState(): AppState {
  const raw = loadRaw()
  return {
    profile: raw.profile
      ? { ...defaultProfile, ...raw.profile }
      : null,
    dayActivities: raw.dayActivities ?? {},
    schedule: raw.schedule ?? [],
    testResults: raw.testResults ?? [],
    uploads: raw.uploads ?? [],
  }
}

export function saveState(state: AppState): void {
  localStorage.setItem(KEY, JSON.stringify(state))
}

export function updateProfile(partial: Partial<UserProfile>): UserProfile {
  const cur = loadState()
  const next: UserProfile = {
    ...defaultProfile,
    ...(cur.profile ?? {}),
    ...partial,
    onboardingComplete: partial.onboardingComplete ?? cur.profile?.onboardingComplete ?? false,
  }
  const full: AppState = {
    ...cur,
    profile: next,
  }
  saveState(full)
  return next
}

export function touchActivity(): void {
  const cur = loadState()
  if (!cur.profile) return
  cur.profile.lastActiveAt = new Date().toISOString()
  saveState(cur)
}

export function upsertDayActivity(date: string, patch: Partial<DayActivity>): DayActivity {
  const cur = loadState()
  const prev = cur.dayActivities[date] ?? {
    date,
    studyMinutes: 0,
    questionsAttempted: 0,
  }
  const next: DayActivity = {
    ...prev,
    ...patch,
    date,
  }
  cur.dayActivities[date] = next
  saveState(cur)
  return next
}

export function appendSchedule(item: ScheduledItem): void {
  const cur = loadState()
  cur.schedule = [...cur.schedule.filter((s) => s.id !== item.id), item]
  saveState(cur)
}

export function removeSchedule(id: string): void {
  const cur = loadState()
  cur.schedule = cur.schedule.filter((s) => s.id !== id)
  saveState(cur)
}

export function appendTestResult(result: TestResult): void {
  const cur = loadState()
  cur.testResults = [result, ...cur.testResults]
  if (cur.profile) {
    cur.profile.lastActiveAt = new Date().toISOString()
  }
  saveState(cur)
}

export function appendUpload(rec: UploadRecord): void {
  const cur = loadState()
  cur.uploads = [rec, ...cur.uploads]
  saveState(cur)
}

export function setRecoveryAcknowledged(flag: boolean): void {
  const cur = loadState()
  if (cur.profile) {
    cur.profile.recoveryAcknowledged = flag
    saveState(cur)
  }
}

/** Return to the welcome / setup screen (no account — local-only). */
export function clearProfile(): void {
  const cur = loadState()
  saveState({
    ...cur,
    profile: null,
  })
}
