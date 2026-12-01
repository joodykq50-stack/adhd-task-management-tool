'use client'

import { useEffect, useState } from 'react'
import { Check, Loader2, Moon, Scissors, Timer, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { Breakdown } from '@/lib/planner-types'
import { usePlanner } from './planner-provider'

const CHEERS = [
  'Nice. That counts.',
  'Done is done. Well played.',
  'Look at you, moving.',
  'One spark earned.',
  'That was the hard part: starting.',
]

const TIMER_OPTIONS = [2, 5, 10]

export function FocusCard() {
  const { focusTask, completeStep, replaceStep, parkTask, nudge, dismissNudge } = usePlanner()
  const [cheer, setCheer] = useState<string | null>(null)
  const [splitting, setSplitting] = useState(false)
  const [splitError, setSplitError] = useState<string | null>(null)
  const [timerEnd, setTimerEnd] = useState<number | null>(null)
  const [timerTotal, setTimerTotal] = useState(0)
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (!timerEnd) return
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [timerEnd])

  useEffect(() => {
    if (!cheer) return
    const id = window.setTimeout(() => setCheer(null), 2600)
    return () => window.clearTimeout(id)
  }, [cheer])

  const step = focusTask?.steps.find((s) => !s.done)
  const doneCount = focusTask?.steps.filter((s) => s.done).length ?? 0
  const remainingMs = timerEnd ? Math.max(0, timerEnd - now) : 0
  const timerFinished = timerEnd !== null && remainingMs === 0

  function startTimer(minutes: number) {
    const start = Date.now()
    setNow(start)
    setTimerTotal(minutes * 60_000)
    setTimerEnd(start + minutes * 60_000)
  }

  function handleDone() {
    if (!focusTask || !step) return
    completeStep(focusTask.id, step.id)
    setCheer(CHEERS[Math.floor(Math.random() * CHEERS.length)])
    setTimerEnd(null)
  }

  async function handleSplit() {
    if (!focusTask || !step) return
    setSplitting(true)
    setSplitError(null)
    try {
      const res = await fetch('/api/breakdown', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: step.text, mode: 'split' }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      replaceStep(focusTask.id, step.id, data as Breakdown)
    } catch (e) {
      setSplitError(e instanceof Error && e.message ? e.message : 'Could not split that one.')
    } finally {
      setSplitting(false)
    }
  }

  if (!focusTask || !step) {
    return (
      <section
        aria-labelledby="focus-heading"
        className="flex flex-col gap-3 rounded-3xl bg-card p-8 shadow-sm ring-1 ring-border"
      >
        <h2 id="focus-heading" className="text-sm font-medium text-muted-foreground">
          Right now
        </h2>
        <p className="text-3xl font-semibold text-pretty">Nothing on deck. That is allowed.</p>
        <p className="leading-relaxed text-muted-foreground">
          {cheer ?? 'Dump a thought below whenever you feel like it, or just rest.'}
        </p>
      </section>
    )
  }

  const mm = Math.floor(remainingMs / 60_000)
  const ss = Math.floor((remainingMs % 60_000) / 1000)
    .toString()
    .padStart(2, '0')

  return (
    <section
      aria-labelledby="focus-heading"
      className="relative flex flex-col gap-6 overflow-hidden rounded-3xl bg-primary p-6 text-primary-foreground shadow-sm md:p-10"
    >
      {nudge && (
        <div
          role="status"
          className="flex items-start justify-between gap-3 rounded-2xl bg-primary-foreground/10 p-4 text-sm leading-relaxed"
        >
          <p>{nudge}</p>
          <button
            type="button"
            onClick={dismissNudge}
            aria-label="Dismiss check-in"
            className="rounded-full p-1 hover:bg-primary-foreground/10"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      )}

      <div className="flex items-center justify-between gap-4">
        <h2 id="focus-heading" className="text-sm font-medium opacity-80">
          Right now · {focusTask.title}
        </h2>
        <ol className="flex items-center gap-1.5" aria-label={`Step ${doneCount + 1} of ${focusTask.steps.length}`}>
          {focusTask.steps.map((s) => (
            <li
              key={s.id}
              className={cn(
                'size-2 rounded-full',
                s.done
                  ? 'bg-accent'
                  : s.id === step.id
                    ? 'bg-primary-foreground'
                    : 'bg-primary-foreground/30',
              )}
            />
          ))}
        </ol>
      </div>

      <div className="flex flex-col gap-2">
        <p
          key={step.id}
          className="animate-in fade-in slide-in-from-bottom-2 text-3xl font-semibold leading-tight text-balance duration-500 md:text-5xl"
        >
          {step.text}
        </p>
        <p className="text-sm opacity-80">About {step.minutes} min. Only this. Nothing else.</p>
      </div>

      <div aria-live="polite" className="min-h-6 text-sm font-medium text-accent">
        {cheer}
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap gap-3">
          <Button
            onClick={handleDone}
            size="lg"
            className="h-14 rounded-full bg-accent px-8 text-base text-accent-foreground hover:bg-accent/90"
          >
            <Check className="size-5" aria-hidden="true" />
            Done
          </Button>
          <Button
            onClick={handleSplit}
            disabled={splitting}
            size="lg"
            variant="ghost"
            className="h-14 rounded-full bg-primary-foreground/10 px-6 text-base text-primary-foreground hover:bg-primary-foreground/20 hover:text-primary-foreground"
          >
            {splitting ? (
              <Loader2 className="size-5 animate-spin" aria-hidden="true" />
            ) : (
              <Scissors className="size-5" aria-hidden="true" />
            )}
            {splitting ? 'Shrinking…' : 'Too big? Split it'}
          </Button>
          <Button
            onClick={() => parkTask(focusTask.id)}
            size="lg"
            variant="ghost"
            className="h-14 rounded-full px-6 text-base text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
          >
            <Moon className="size-5" aria-hidden="true" />
            Not now
          </Button>
        </div>
        {splitError && <p className="text-sm">{splitError}</p>}
      </div>

      <div className="flex flex-col gap-3 border-t border-primary-foreground/15 pt-5">
        {timerEnd === null ? (
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <Timer className="size-4 opacity-80" aria-hidden="true" />
            <span className="opacity-80">Want a gentle timer?</span>
            {TIMER_OPTIONS.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => startTimer(m)}
                className="rounded-full bg-primary-foreground/10 px-3 py-1 hover:bg-primary-foreground/20 focus-visible:ring-2 focus-visible:ring-primary-foreground focus-visible:outline-none"
              >
                {m} min
              </button>
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-sm">
              <span role="timer" aria-live="off" className="font-medium tabular-nums">
                {timerFinished ? 'Time is up. Keep going or stop here, both are wins.' : `${mm}:${ss} left`}
              </span>
              <button
                type="button"
                onClick={() => setTimerEnd(null)}
                className="rounded-full px-3 py-1 opacity-80 hover:bg-primary-foreground/10 hover:opacity-100"
              >
                {timerFinished ? 'Close' : 'Stop timer'}
              </button>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-primary-foreground/15">
              <div
                className="h-full rounded-full bg-accent transition-[width] duration-1000 ease-linear"
                style={{ width: `${timerTotal ? (remainingMs / timerTotal) * 100 : 0}%` }}
              />
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
