import { useCallback, useEffect, useMemo, useState } from 'react'
import type { UserProfile } from '../types'
import {
  appendSchedule,
  loadState,
  removeSchedule,
  setRecoveryAcknowledged,
  touchActivity,
  upsertDayActivity,
} from '../lib/storage'
import { buildTodaysPlan, simulateTodayMetrics, suggestMockDay } from '../lib/simulate'
import { daysSince, startOfWeekMonday, todayKey, weekLabels } from '../lib/dates'

type Props = {
  profile: UserProfile
  onOpenSetup: () => void
  onSignOut: () => void
  onStartTest: () => void
  onOpenVoice: () => void
  reloadKey: number
}

export function Dashboard({ profile, onOpenSetup, onSignOut, onStartTest, onOpenVoice, reloadKey }: Props) {
  const [, setTick] = useState(0)
  const rerender = useCallback(() => setTick((x) => x + 1), [])

  const lastActive = profile.lastActiveAt
  const inactiveDays = daysSince(lastActive)
  const showRecovery = inactiveDays >= 3 && !profile.recoveryAcknowledged
  const useLightPlan = inactiveDays >= 3

  useEffect(() => {
    const key = todayKey()
    const state = loadState()
    if (!state.dayActivities[key]) {
      const sim = simulateTodayMetrics(key, profile)
      upsertDayActivity(key, {
        studyMinutes: sim.studyMinutes,
        questionsAttempted: sim.questionsAttempted,
      })
    }
    rerender()
  }, [profile, reloadKey, rerender])

  const state = loadState()
  const today = todayKey()
  const activity = state.dayActivities[today] ?? {
    date: today,
    studyMinutes: 0,
    questionsAttempted: 0,
  }

  const plan = useMemo(() => buildTodaysPlan(profile, useLightPlan), [profile, useLightPlan])

  const weekStart = startOfWeekMonday(new Date())
  const schedule = state.schedule

  const weekly = useMemo(() => {
    const keys: string[] = []
    for (let i = 6; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      keys.push(d.toISOString().slice(0, 10))
    }
    let hours = 0
    let qs = 0
    for (const k of keys) {
      const a = state.dayActivities[k]
      if (a) {
        hours += a.studyMinutes / 60
        qs += a.questionsAttempted
      }
    }
    const tests = state.testResults.filter((t) => {
      const d = t.date.slice(0, 10)
      return keys.includes(d)
    }).length
    const trend =
      hours >= 8 ? 'Strong week — keep mocks regular' : hours >= 4 ? 'Steady — add one mock' : 'Light week — bump daily blocks slightly'
    return { hours, qs, tests, trend }
  }, [state.dayActivities, state.testResults, reloadKey])

  function ackRecovery() {
    setRecoveryAcknowledged(true)
    touchActivity()
    rerender()
  }

  function addScheduled(type: 'mock' | 'pyq', dayIndex: number) {
    const id = crypto.randomUUID()
    const label =
      type === 'mock'
        ? `Full mock · ${weekLabels()[dayIndex]}`
        : `PYQ session · ${weekLabels()[dayIndex]}`
    appendSchedule({ id, type, dayIndex, label })
    touchActivity()
    rerender()
  }

  const workingLabel = profile.workingProfessional
    ? `Lite Plan (${Math.min(60, profile.dailyMinutes)} mins)`
    : null

  const hoursToday = (activity.studyMinutes / 60).toFixed(1)

  return (
    <div className="mx-auto max-w-lg px-4 pb-28 pt-6">
      <nav className="mb-4 flex flex-wrap items-center gap-2 text-left text-sm">
        <button
          type="button"
          onClick={() => {
            touchActivity()
            onOpenSetup()
          }}
          className="rounded-lg font-medium text-optima-700 hover:underline"
        >
          ← Profile & setup
        </button>
        <span className="text-slate-300" aria-hidden>
          ·
        </span>
        <button
          type="button"
          onClick={onSignOut}
          className="rounded-lg font-medium text-slate-500 hover:text-slate-800 hover:underline"
        >
          Sign out
        </button>
      </nav>
      <header className="text-left">
        <p className="text-xs font-semibold uppercase tracking-wider text-optima-600">
          Optima Learn
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
          Your CAT Command Center
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Target {profile.targetYear} · {profile.level} ·{' '}
          {profile.workingProfessional ? 'Working mode' : 'Full-time prep'}
        </p>
        {workingLabel && (
          <p className="mt-2 inline-block rounded-full bg-optima-100 px-3 py-1 text-xs font-semibold text-optima-800">
            {workingLabel}
          </p>
        )}
      </header>

      {showRecovery && (
        <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-left shadow-sm">
          <p className="text-sm font-semibold text-amber-900">Let’s restart with a light plan</p>
          <p className="mt-1 text-sm text-amber-800/90">
            You were away for {inactiveDays} days. We’ve reduced today’s workload automatically—tap
            continue when you’re ready.
          </p>
          <button
            type="button"
            onClick={ackRecovery}
            className="mt-3 rounded-xl bg-amber-700 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-800"
          >
            Continue with light plan
          </button>
        </div>
      )}

      <section className="mt-6 space-y-3">
        <h2 className="text-sm font-semibold text-slate-800">Auto tracking</h2>
        <p className="text-xs text-slate-500">
          Simulated passive signals: focus time & questions—no manual tick boxes.
        </p>
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 text-left shadow-sm">
            <p className="text-xs font-medium text-slate-500">Today</p>
            <p className="mt-1 text-lg font-bold text-optima-800">
              You studied {hoursToday} hrs today
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 text-left shadow-sm">
            <p className="text-xs font-medium text-slate-500">Questions</p>
            <p className="mt-1 text-lg font-bold text-slate-900">
              {activity.questionsAttempted} questions solved
            </p>
          </div>
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-sm font-semibold text-slate-800">Today’s plan · auto-adjusted</h2>
        <ul className="mt-3 space-y-3">
          {plan.map((item) => (
            <li
              key={item.section}
              className="rounded-2xl border border-slate-200/80 bg-white p-4 text-left shadow-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-optima-700">{item.section}</span>
                <span className="text-xs font-medium text-slate-500">{item.minutes} min</span>
              </div>
              <p className="mt-2 text-sm text-slate-800">{item.task}</p>
              <p className="mt-1 text-xs text-slate-500">{item.reason}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-8">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-800">Calendar · tests</h2>
          <span className="text-xs text-optima-700">
            Suggestion: Schedule mock this {suggestMockDay()}
          </span>
        </div>
        <div className="mt-3 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm">
          <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-medium text-slate-500">
            {weekLabels().map((l) => (
              <div key={l}>{l}</div>
            ))}
          </div>
          <div className="mt-2 grid grid-cols-7 gap-1">
            {weekLabels().map((_, i) => {
              const d = new Date(weekStart)
              d.setDate(weekStart.getDate() + i)
              const isToday = d.toISOString().slice(0, 10) === today
              const items = schedule.filter((s) => s.dayIndex === i)
              return (
                <div
                  key={i}
                  className={`flex min-h-[4.5rem] flex-col gap-0.5 rounded-lg border p-1 text-left ${
                    isToday ? 'border-optima-300 bg-optima-50/60' : 'border-slate-100 bg-slate-50/50'
                  }`}
                >
                  <span className="text-[10px] font-semibold text-slate-400">{d.getDate()}</span>
                  {items.map((ev) => (
                    <span
                      key={ev.id}
                      className={`truncate rounded px-0.5 text-[9px] font-medium ${
                        ev.type === 'mock'
                          ? 'bg-optima-600 text-white'
                          : 'bg-slate-600 text-white'
                      }`}
                      title={ev.label}
                    >
                      {ev.type === 'mock' ? 'Mock' : 'PYQ'}
                    </span>
                  ))}
                </div>
              )
            })}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <ScheduleMenu label="Schedule mock" onPick={(day) => addScheduled('mock', day)} />
            <ScheduleMenu label="Add PYQ session" onPick={(day) => addScheduled('pyq', day)} tone="dark" />
          </div>
          {schedule.length > 0 && (
            <ul className="mt-3 space-y-1 border-t border-slate-100 pt-3 text-left text-xs text-slate-600">
              {schedule.map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-2">
                  <span>{s.label}</span>
                  <button
                    type="button"
                    className="text-optima-600 hover:underline"
                    onClick={() => {
                      removeSchedule(s.id)
                      rerender()
                    }}
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-sm font-semibold text-slate-800">PYQ + practice</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {[
            ['CAT 2023 · Slot 1', 'Full PYQ with solutions'],
            ['CAT 2022 · Mixed', 'Quant-heavy recall set'],
            ['VARC push pack', '4 RCs + para summary'],
            ['LRDI sprint', '2 sets · 40 minutes'],
          ].map(([t, d]) => (
            <div
              key={t}
              className="rounded-2xl border border-slate-200/80 bg-white p-4 text-left shadow-sm"
            >
              <p className="text-sm font-semibold text-slate-900">{t}</p>
              <p className="mt-1 text-xs text-slate-500">{d}</p>
              <button
                type="button"
                className="mt-3 text-xs font-semibold text-optima-700 hover:underline"
              >
                Open
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-8 rounded-2xl border border-slate-200/80 bg-white p-4 text-left shadow-sm">
        <h2 className="text-sm font-semibold text-slate-800">Weekly insights</h2>
        <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl bg-slate-50 py-3">
            <dt className="text-[10px] font-medium uppercase text-slate-500">Hours</dt>
            <dd className="text-lg font-bold text-slate-900">{weekly.hours.toFixed(1)}</dd>
          </div>
          <div className="rounded-xl bg-slate-50 py-3">
            <dt className="text-[10px] font-medium uppercase text-slate-500">Tests</dt>
            <dd className="text-lg font-bold text-slate-900">{weekly.tests}</dd>
          </div>
          <div className="rounded-xl bg-slate-50 py-3">
            <dt className="text-[10px] font-medium uppercase text-slate-500">Questions</dt>
            <dd className="text-lg font-bold text-slate-900">{weekly.qs}</dd>
          </div>
        </dl>
        <p className="mt-3 text-xs text-slate-600">{weekly.trend}</p>
      </section>

      <div className="fixed bottom-0 left-0 right-0 border-t border-slate-200/80 bg-white/95 p-3 backdrop-blur supports-[backdrop-filter]:bg-white/80">
        <div className="mx-auto flex max-w-lg gap-2">
          <button
            type="button"
            onClick={() => {
              touchActivity()
              onStartTest()
            }}
            className="flex-1 rounded-xl bg-optima-600 py-3 text-sm font-semibold text-white shadow-md shadow-optima-600/20 hover:bg-optima-700"
          >
            Take test
          </button>
          <button
            type="button"
            onClick={onOpenVoice}
            className="flex shrink-0 items-center justify-center gap-1 rounded-xl border border-optima-200 bg-optima-50 px-3 py-3 text-sm font-semibold text-optima-900 hover:bg-optima-100"
            aria-label="Ask your prep assistant"
          >
            <span aria-hidden>🎤</span>
            <span className="hidden sm:inline">Ask</span>
          </button>
        </div>
        <p className="mx-auto mt-2 max-w-lg text-center text-[10px] text-slate-400">
          🎤 Ask your prep assistant
        </p>
      </div>
    </div>
  )
}

function ScheduleMenu({
  label,
  onPick,
  tone = 'primary',
}: {
  label: string
  onPick: (dayIndex: number) => void
  tone?: 'primary' | 'dark'
}) {
  const [open, setOpen] = useState(false)
  const btn =
    tone === 'primary'
      ? 'bg-optima-600 text-white hover:bg-optima-700'
      : 'bg-slate-800 text-white hover:bg-slate-900'

  return (
    <div className="relative">
      <button type="button" onClick={() => setOpen(!open)} className={`rounded-xl px-3 py-2 text-xs font-semibold ${btn}`}>
        {label}
      </button>
      {open && (
        <div className="absolute left-0 z-20 mt-1 w-44 rounded-xl border border-slate-200 bg-white py-1 shadow-lg">
          {weekLabels().map((l, i) => (
            <button
              key={l}
              type="button"
              className="block w-full px-3 py-2 text-left text-xs text-slate-700 hover:bg-optima-50"
              onClick={() => {
                onPick(i)
                setOpen(false)
              }}
            >
              {l}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
