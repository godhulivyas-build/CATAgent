import { useCallback, useMemo, useState } from 'react'
import { Dashboard } from './components/Dashboard'
import { Onboarding } from './components/Onboarding'
import { TestFlow } from './components/TestFlow'
import { VoiceAssistant } from './components/VoiceAssistant'
import { loadState, touchActivity } from './lib/storage'

function yesterdayKey(): string {
  const d = new Date()
  d.setDate(d.getDate() - 1)
  return d.toISOString().slice(0, 10)
}

export default function App() {
  const [revision, setRevision] = useState(0)
  const refresh = useCallback(() => setRevision((r) => r + 1), [])

  const state = loadState()
  const profile = state.profile
  const needsOnboarding = !profile?.onboardingComplete

  const [view, setView] = useState<'dashboard' | 'test'>('dashboard')
  const [voiceOpen, setVoiceOpen] = useState(false)

  const missedYesterday = useMemo(() => {
    const y = yesterdayKey()
    const a = state.dayActivities[y]
    if (!a) return true
    return a.studyMinutes < 25
  }, [state.dayActivities, revision])

  if (needsOnboarding) {
    return (
      <Onboarding
        onDone={() => {
          refresh()
        }}
      />
    )
  }

  if (view === 'test') {
    return (
      <TestFlow
        onBack={() => setView('dashboard')}
        onFinish={() => refresh()}
      />
    )
  }

  return (
    <>
      <Dashboard
        profile={profile!}
        onStartTest={() => setView('test')}
        onOpenVoice={() => {
          touchActivity()
          setVoiceOpen(true)
        }}
        reloadKey={revision}
      />
      <VoiceAssistant
        open={voiceOpen}
        onClose={() => setVoiceOpen(false)}
        profile={profile!}
        missedYesterday={missedYesterday}
      />
    </>
  )
}
