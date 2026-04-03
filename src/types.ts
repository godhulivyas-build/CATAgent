export type PrepLevel = 'beginner' | 'intermediate' | 'advanced'

export type UserProfile = {
  targetYear: number
  dailyMinutes: number
  level: PrepLevel
  workingProfessional: boolean
  onboardingComplete: boolean
  lastActiveAt: string
  recoveryAcknowledged?: boolean
}

export type DayActivity = {
  date: string
  studyMinutes: number
  questionsAttempted: number
}

export type ScheduledItem = {
  id: string
  type: 'mock' | 'pyq'
  dayIndex: number
  label: string
  timeSlot?: string
}

export type TestResult = {
  id: string
  date: string
  score: number
  accuracy: number
  timeMinutes: number
  swot: {
    strengths: string[]
    weaknesses: string[]
    opportunities: string[]
    threats: string[]
  }
}

export type UploadRecord = {
  id: string
  date: string
  testId: string
  fileName: string
}

export type AppState = {
  profile: UserProfile | null
  dayActivities: Record<string, DayActivity>
  schedule: ScheduledItem[]
  testResults: TestResult[]
  uploads: UploadRecord[]
}
