import { useState } from 'react'
import type { UserProfile } from '../types'
import { voiceReply } from '../lib/simulate'

type Props = {
  open: boolean
  onClose: () => void
  profile: UserProfile | null
  missedYesterday: boolean
}

export function VoiceAssistant({ open, onClose, profile, missedYesterday }: Props) {
  const [input, setInput] = useState('')
  const [lastQ, setLastQ] = useState('')
  const [reply, setReply] = useState('')

  if (!open) return null

  function ask() {
    const q = input.trim() || 'What should I focus on today?'
    setLastQ(q)
    setReply(voiceReply(q, profile, missedYesterday))
    setInput('')
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 p-4 pb-safe sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="voice-title"
    >
      <div className="max-h-[85dvh] w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-4 py-3">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="shrink-0 rounded-lg px-2 py-1 text-xs font-semibold text-optima-700 hover:bg-optima-50"
            >
              ← Back
            </button>
            <h2 id="voice-title" className="truncate text-sm font-semibold text-slate-900">
              Prep assistant
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
            aria-label="Close"
          >
            ✕
          </button>
        </div>
        <div className="space-y-4 p-4">
          <p className="text-xs text-slate-500">
            Simulated guidance—typed for demo. Connect a real voice stack when you’re ready.
          </p>
          <div className="rounded-xl bg-optima-50 p-3 text-sm text-slate-800">
            <p className="text-xs font-medium text-optima-700">Example</p>
            <p className="mt-1 italic text-slate-600">
              “What should I focus on today?”
            </p>
          </div>
          {(lastQ || reply) && (
            <div className="space-y-2 rounded-xl border border-slate-100 bg-slate-50/80 p-3 text-sm">
              {lastQ && (
                <p>
                  <span className="font-medium text-slate-700">You:</span> {lastQ}
                </p>
              )}
              {reply && (
                <p>
                  <span className="font-medium text-optima-700">Assistant:</span> {reply}
                </p>
              )}
            </div>
          )}
          <div className="flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && ask()}
              placeholder="Ask anything about today’s prep…"
              className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-optima-500"
            />
            <button
              type="button"
              onClick={ask}
              className="shrink-0 rounded-xl bg-optima-600 px-4 py-2 text-sm font-semibold text-white hover:bg-optima-700"
            >
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
