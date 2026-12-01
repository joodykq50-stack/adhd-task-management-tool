'use client'

import { useState } from 'react'
import { ArrowUpRight, Moon, RotateCcw, Trash2 } from 'lucide-react'
import type { Task } from '@/lib/planner-types'
import { usePlanner } from './planner-provider'

const VISIBLE = 3

const ENERGY_LABEL = { low: 'Low energy', medium: 'Some energy', high: 'Needs a spark' } as const

function TaskRow({ task, onFocus, onPark }: { task: Task; onFocus: () => void; onPark: () => void }) {
  const left = task.steps.filter((s) => !s.done).length
  const minutes = task.steps.filter((s) => !s.done).reduce((n, s) => n + s.minutes, 0)
  return (
    <li className="flex items-center justify-between gap-3 rounded-2xl bg-card px-4 py-3 ring-1 ring-border">
      <div className="flex min-w-0 flex-col gap-0.5">
        <p className="truncate font-medium">{task.title}</p>
        <p className="text-xs text-muted-foreground">
          {ENERGY_LABEL[task.energy]} · {left} {left === 1 ? 'step' : 'steps'} · ~{minutes} min
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          onClick={onPark}
          aria-label={`Park ${task.title} for later`}
          className="rounded-full p-2 text-muted-foreground hover:bg-secondary hover:text-foreground"
        >
          <Moon className="size-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onFocus}
          className="flex items-center gap-1 rounded-full bg-secondary px-3 py-1.5 text-sm font-medium hover:bg-primary hover:text-primary-foreground"
        >
          Focus
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </button>
      </div>
    </li>
  )
}

export function TaskList() {
  const { activeTasks, parkedTasks, focusTask, focusOn, parkTask, unparkTask, removeTask } =
    usePlanner()
  const [showAll, setShowAll] = useState(false)

  const upNext = activeTasks.filter((t) => t.id !== focusTask?.id)
  const visible = showAll ? upNext : upNext.slice(0, VISIBLE)
  const hidden = upNext.length - visible.length

  return (
    <section aria-labelledby="next-heading" className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="next-heading" className="text-lg font-semibold">
          Up next
        </h2>
        <p className="text-xs text-muted-foreground">Sorted by your energy</p>
      </div>

      {upNext.length === 0 ? (
        <p className="rounded-2xl border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
          Nothing waiting. Enjoy the quiet.
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {visible.map((t) => (
            <TaskRow
              key={t.id}
              task={t}
              onFocus={() => {
                focusOn(t.id)
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
              onPark={() => parkTask(t.id)}
            />
          ))}
        </ul>
      )}

      {hidden > 0 && (
        <button
          type="button"
          onClick={() => setShowAll(true)}
          className="self-start text-sm text-primary underline-offset-4 hover:underline"
        >
          {`Show ${hidden} more (hidden to keep things calm)`}
        </button>
      )}

      {parkedTasks.length > 0 && (
        <details className="group rounded-2xl bg-secondary/60 px-4 py-3">
          <summary className="cursor-pointer text-sm font-medium text-muted-foreground">
            {`Parked for later (${parkedTasks.length}) — no rush`}
          </summary>
          <ul className="mt-3 flex flex-col gap-2">
            {parkedTasks.map((t) => (
              <li key={t.id} className="flex items-center justify-between gap-3 text-sm">
                <span className="truncate">{t.title}</span>
                <div className="flex shrink-0 gap-1">
                  <button
                    type="button"
                    onClick={() => unparkTask(t.id)}
                    className="flex items-center gap-1 rounded-full px-2 py-1 hover:bg-card"
                  >
                    <RotateCcw className="size-3.5" aria-hidden="true" />
                    Bring back
                  </button>
                  <button
                    type="button"
                    onClick={() => removeTask(t.id)}
                    aria-label={`Let go of ${t.title}`}
                    className="rounded-full p-1.5 text-muted-foreground hover:bg-card hover:text-foreground"
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  )
}
