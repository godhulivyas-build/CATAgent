import { useMemo, useState } from 'react'
import type { TestResult } from '../types'
import { appendTestResult, appendUpload, loadState, upsertDayActivity } from '../lib/storage'
import { todayKey } from '../lib/dates'

type Props = {
  onBack: () => void
  onFinish: (r: TestResult) => void
}

const QUESTIONS = [
  {
    q: 'If the average of five numbers is 24, and four of them sum to 90, the fifth is:',
    options: ['30', '34', '28', '32'],
    correct: 0,
  },
  {
    q: 'In a passage, the author’s primary purpose is most likely to:',
    options: ['Define a term', 'Challenge an assumption', 'Narrate an event', 'Compare two eras'],
    correct: 1,
  },
  {
    q: 'A set of 6 people sit in a row. A is not at either end. How many arrangements if B is fixed at the left end?',
    options: ['24', '60', '120', '720'],
    correct: 2,
  },
]

function makeResult(accuracy: number, timeMinutes: number): TestResult {
  return {
    id: crypto.randomUUID(),
    date: new Date().toISOString(),
    score: accuracy,
    accuracy,
    timeMinutes,
    swot: {
      strengths: ['Strong in Arithmetic', 'Solid RC inference on medium passages'],
      weaknesses: ['Slow in LRDI caselets under time', 'Occasional careless algebra slips'],
      opportunities: ['Improve reading speed with 15-min daily skims', 'Add 2 timed LRDI sets per week'],
      threats: ['Time pressure in sectional mocks', 'Fatigue on exam day if mocks are irregular'],
    },
  }
}

export function TestFlow({ onBack, onFinish }: Props) {
  const [step, setStep] = useState<'exam' | 'upload' | 'result'>('exam')
  const [idx, setIdx] = useState(0)
  const [answers, setAnswers] = useState<(number | null)[]>(() => QUESTIONS.map(() => null))
  const [started] = useState(() => Date.now())
  const [uploadMsg, setUploadMsg] = useState<string | null>(null)
  const [result, setResult] = useState<TestResult | null>(null)

  const q = QUESTIONS[idx]

  const progress = useMemo(() => ((idx + 1) / QUESTIONS.length) * 100, [idx])

  function pick(optionIndex: number) {
    const next = [...answers]
    next[idx] = optionIndex
    setAnswers(next)
  }

  function nextQ() {
    if (idx < QUESTIONS.length - 1) setIdx(idx + 1)
    else {
      const correct = answers.reduce<number>(
        (acc, a, i) => acc + (a !== null && a === QUESTIONS[i].correct ? 1 : 0),
        0,
      )
      const accuracy = Math.round((correct / QUESTIONS.length) * 100)
      const timeMinutes = Math.max(1, Math.round((Date.now() - started) / 60000))
      const r = makeResult(accuracy, timeMinutes)
      setResult(r)
      appendTestResult(r)
      upsertDayActivity(todayKey(), {
        studyMinutes: (loadState().dayActivities[todayKey()]?.studyMinutes ?? 0) + timeMinutes,
        questionsAttempted:
          (loadState().dayActivities[todayKey()]?.questionsAttempted ?? 0) + QUESTIONS.length,
      })
      setStep('upload')
    }
  }

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    if (!f || !result) return
    appendUpload({
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
      testId: result.id,
      fileName: f.name,
    })
    setUploadMsg('Uploaded successfully')
  }

  if (step === 'result' && result) {
    return (
      <div className="mx-auto max-w-lg space-y-4 px-4 py-6">
        <button
          type="button"
          onClick={onBack}
          className="text-sm font-medium text-optima-700 hover:underline"
        >
          ← Back to Command Center
        </button>
        <ResultsPanel result={result} />
      </div>
    )
  }

  if (step === 'upload' && result) {
    return (
      <div className="mx-auto max-w-lg space-y-4 px-4 py-6">
        <button
          type="button"
          onClick={onBack}
          className="text-sm font-medium text-optima-700 hover:underline"
        >
          ← Back to Command Center
        </button>
        <h1 className="text-xl font-bold text-slate-900">Handwritten upload</h1>
        <p className="text-sm text-slate-600 snap-center">
          Snap rough work for your records. Analysis below is simulated for the demo.
        </p>
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-optima-200 bg-optima-50/50 px-4 py-10 transition hover:border-optima-400">
          <span className="text-sm font-medium text-optima-800">Tap to upload image</span>
          <span className="mt-1 text-xs text-slate-500">PNG or JPG</span>
          <input type="file" accept="image/*" className="hidden" onChange={onFile} />
        </label>
        {uploadMsg && (
          <p className="rounded-xl bg-emerald-50 px-3 py-2 text-center text-sm font-medium text-emerald-800">
            {uploadMsg}
          </p>
        )}
        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={() => {
              setStep('result')
              onFinish(result)
            }}
            className="flex-1 rounded-xl bg-optima-600 py-3 text-sm font-semibold text-white hover:bg-optima-700"
          >
            See AI analysis
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-lg space-y-4 px-4 py-6">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="text-sm font-medium text-optima-700 hover:underline"
        >
          ← Back
        </button>
        <span className="text-xs font-medium text-slate-500">
          Q {idx + 1} / {QUESTIONS.length}
        </span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-slate-200">
        <div
          className="h-full rounded-full bg-optima-500 transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <p className="text-base font-medium leading-snug text-slate-900">{q.q}</p>
        <div className="mt-4 space-y-2">
          {q.options.map((opt, i) => (
            <button
              key={opt}
              type="button"
              onClick={() => pick(i)}
              className={`w-full rounded-xl border px-4 py-3 text-left text-sm transition ${
                answers[idx] === i
                  ? 'border-optima-600 bg-optima-50 text-optima-900'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-optima-200'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>
      <button
        type="button"
        disabled={answers[idx] === null}
        onClick={nextQ}
        className="w-full rounded-xl bg-optima-600 py-3 text-sm font-semibold text-white shadow-md disabled:opacity-50 hover:bg-optima-700"
      >
        {idx < QUESTIONS.length - 1 ? 'Next' : 'Submit'}
      </button>
    </div>
  )
}

function ResultsPanel({ result }: { result: TestResult }) {
  return (
    <>
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">Summary</h2>
        <dl className="mt-3 grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
          <div className="rounded-xl bg-optima-50 p-3">
            <dt className="text-xs text-optima-700">Score</dt>
            <dd className="text-xl font-bold text-optima-900">{result.score}/100</dd>
          </div>
          <div className="rounded-xl bg-slate-50 p-3">
            <dt className="text-xs text-slate-500">Accuracy</dt>
            <dd className="text-xl font-bold text-slate-900">{result.accuracy}%</dd>
          </div>
          <div className="rounded-xl bg-slate-50 p-3 sm:col-span-1">
            <dt className="text-xs text-slate-500">Time</dt>
            <dd className="text-xl font-bold text-slate-900">{result.timeMinutes} min</dd>
          </div>
        </dl>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">SWOT analysis</h2>
        <p className="mt-1 text-xs text-slate-500">Simulated insight from your attempt pattern</p>
        <ul className="mt-4 space-y-3 text-sm">
          <SwotBlock title="Strengths" items={result.swot.strengths} tone="emerald" />
          <SwotBlock title="Weaknesses" items={result.swot.weaknesses} tone="amber" />
          <SwotBlock title="Opportunities" items={result.swot.opportunities} tone="sky" />
          <SwotBlock title="Threats" items={result.swot.threats} tone="rose" />
        </ul>
      </div>
    </>
  )
}

function SwotBlock({
  title,
  items,
  tone,
}: {
  title: string
  items: string[]
  tone: 'emerald' | 'amber' | 'sky' | 'rose'
}) {
  const map = {
    emerald: 'bg-emerald-50 text-emerald-900 ring-emerald-100',
    amber: 'bg-amber-50 text-amber-950 ring-amber-100',
    sky: 'bg-sky-50 text-sky-900 ring-sky-100',
    rose: 'bg-rose-50 text-rose-900 ring-rose-100',
  } as const
  return (
    <li className={`rounded-xl p-3 ring-1 ${map[tone]}`}>
      <span className="text-xs font-semibold uppercase tracking-wide opacity-80">{title}</span>
      <ul className="mt-2 list-inside list-disc space-y-1 text-sm">
        {items.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
    </li>
  )
}
