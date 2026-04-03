import { useEffect, useState } from 'react'
import type { PrepLevel, UserProfile } from '../types'
import { updateProfile } from '../lib/storage'

type Props = {
  mode: 'initial' | 'edit'
  existingProfile?: UserProfile | null
  onDone: () => void
  onBackToDashboard?: () => void
}

export function Onboarding({ mode, existingProfile, onDone, onBackToDashboard }: Props) {
  const nextYear = new Date().getFullYear() + 1
  const [targetYear, setTargetYear] = useState(nextYear)
  const [dailyMinutes, setDailyMinutes] = useState(120)
  const [level, setLevel] = useState<PrepLevel>('intermediate')
  const [working, setWorking] = useState(false)

  useEffect(() => {
    if (!existingProfile) return
    setTargetYear(existingProfile.targetYear)
    setDailyMinutes(
      existingProfile.workingProfessional
        ? Math.min(existingProfile.dailyMinutes, 60)
        : existingProfile.dailyMinutes,
    )
    setLevel(existingProfile.level)
    setWorking(existingProfile.workingProfessional)
  }, [existingProfile])

  function submit(e: React.FormEvent) {
    e.preventDefault()
    updateProfile({
      targetYear,
      dailyMinutes: working ? Math.min(dailyMinutes, 60) : dailyMinutes,
      level,
      workingProfessional: working,
      onboardingComplete: true,
      lastActiveAt: new Date().toISOString(),
    })
    onDone()
  }

  const showBack = mode === 'edit' && onBackToDashboard

  return (
    <div className="mx-auto flex min-h-dvh max-w-lg flex-col justify-center px-4 py-8">
      {showBack && (
        <div className="mb-4 text-left">
          <button
            type="button"
            onClick={onBackToDashboard}
            className="text-sm font-medium text-optima-700 hover:underline"
          >
            ← Back to Command Center
          </button>
        </div>
      )}

      <div className="mb-2 text-center">
        <p className="text-sm font-semibold text-optima-600">Optima Learn</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {mode === 'edit' ? 'Profile & setup' : 'Your prep assistant'}
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          {mode === 'edit'
            ? 'Update your targets and schedule assumptions—changes apply to your dashboard immediately.'
            : 'We’ll shape your dashboard and auto-track your rhythm—minimal checkboxes.'}
        </p>
      </div>

      <form
        onSubmit={submit}
        className="mt-8 space-y-5 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-optima-500/5"
      >
        <label className="block text-left">
          <span className="text-sm font-medium text-slate-800">Target CAT year</span>
          <select
            value={targetYear}
            onChange={(e) => setTargetYear(Number(e.target.value))}
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-slate-900 outline-none ring-optima-500 focus:ring-2"
          >
            <option value={nextYear}>{nextYear}</option>
            <option value={nextYear + 1}>{nextYear + 1}</option>
          </select>
        </label>

        <label className="block text-left">
          <span className="text-sm font-medium text-slate-800">Daily time you can give</span>
          <div className="mt-1.5 flex items-center gap-3">
            <input
              type="range"
              min={30}
              max={240}
              step={15}
              value={dailyMinutes}
              onChange={(e) => setDailyMinutes(Number(e.target.value))}
              className="h-2 flex-1 accent-optima-600"
            />
            <span className="w-16 shrink-0 text-right text-sm font-semibold text-optima-700">
              {dailyMinutes} min
            </span>
          </div>
        </label>

        <fieldset className="text-left">
          <legend className="text-sm font-medium text-slate-800">Current level</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {(
              [
                ['beginner', 'Beginner'],
                ['intermediate', 'Intermediate'],
                ['advanced', 'Advanced'],
              ] as const
            ).map(([val, label]) => (
              <label
                key={val}
                className={`cursor-pointer rounded-full border px-3 py-1.5 text-sm font-medium transition ${
                  level === val
                    ? 'border-optima-600 bg-optima-50 text-optima-800'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-optima-200'
                }`}
              >
                <input
                  type="radio"
                  name="level"
                  value={val}
                  checked={level === val}
                  onChange={() => setLevel(val)}
                  className="sr-only"
                />
                {label}
              </label>
            ))}
          </div>
        </fieldset>

        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-left">
          <input
            type="checkbox"
            checked={working}
            onChange={(e) => setWorking(e.target.checked)}
            className="mt-1 size-4 rounded border-slate-300 text-optima-600 focus:ring-optima-500"
          />
          <span>
            <span className="font-medium text-slate-800">Working professional</span>
            <span className="mt-0.5 block text-sm text-slate-600">
              Enables Lite Plan mode with tighter, realistic blocks.
            </span>
          </span>
        </label>

        <button
          type="submit"
          className="w-full rounded-xl bg-optima-600 py-3 text-sm font-semibold text-white shadow-md shadow-optima-600/25 transition hover:bg-optima-700"
        >
          {mode === 'edit' ? 'Save & return' : 'Open my Command Center'}
        </button>
      </form>
    </div>
  )
}
