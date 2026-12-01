'use client'

import { createContext, use, useCallback, useEffect, useMemo, useState } from 'react'
import type { Breakdown, Energy, Task } from '@/lib/planner-types'

const uid = () => Math.random().toString(36).slice(2, 10)

const ENERGY_RANK: Record<Energy, number> = { low: 0, medium: 1, high: 2 }

const NUDGES = [
  'Quick check-in. Still with it, or did your brain wander off? Both are fine.',
  'Gentle nudge: sip some water, then glance at your one step.',
  'Checking in. If this step feels heavy, try splitting it smaller.',
  'Hey. No pressure. Want to pick the step back up, or take a short break?',
]

function makeTask(b: Breakdown): Task {
  return {
    id: uid(),
    title: b.title,
    energy: b.energy,
    parked: false,
    steps: b.steps.map((s) => ({ id: uid(), text: s.text, minutes: s.minutes, done: false })),
  }
}

const SEED: Task[] = [
  makeTask({
    title: 'Reply to Sam’s email',
    energy: 'low',
    steps: [
      { text: 'Open your inbox', minutes: 1 },
      { text: 'Find Sam’s email and read it once', minutes: 2 },
      { text: 'Type one messy sentence back', minutes: 3 },
      { text: 'Tidy it up and hit send', minutes: 3 },
    ],
  }),
  makeTask({
    title: 'Clear the kitchen counter',
    energy: 'medium',
    steps: [
      { text: 'Put on one song you like', minutes: 1 },
      { text: 'Move dishes into the sink', minutes: 3 },
      { text: 'Throw away any trash', minutes: 2 },
      { text: 'Wipe the counter once', minutes: 3 },
    ],
  }),
]

export type Reward = { label: string; goal: number }

type PlannerState = {
  tasks: Task[]
  energy: Energy
  sparks: number
  reward: Reward
  rewardReady: boolean
  checkInMinutes: number | null
  nudge: string | null
  focusTask: Task | null
  activeTasks: Task[]
  parkedTasks: Task[]
  planContext: string
  setEnergy: (e: Energy) => void
  addTask: (b: Breakdown) => void
  completeStep: (taskId: string, stepId: string) => void
  replaceStep: (taskId: string, stepId: string, b: Breakdown) => void
  focusOn: (taskId: string) => void
  parkTask: (taskId: string) => void
  unparkTask: (taskId: string) => void
  removeTask: (taskId: string) => void
  setReward: (r: Reward) => void
  claimReward: () => void
  setCheckInMinutes: (m: number | null) => void
  dismissNudge: () => void
}

const PlannerContext = createContext<PlannerState | null>(null)

export function PlannerProvider({ children }: { children: React.ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>(SEED)
  const [energy, setEnergy] = useState<Energy>('medium')
  const [focusId, setFocusId] = useState<string | null>(null)
  const [sparks, setSparks] = useState(0)
  const [reward, setReward] = useState<Reward>({ label: 'Make a cup of tea', goal: 5 })
  const [checkInMinutes, setCheckInMinutes] = useState<number | null>(null)
  const [nudge, setNudge] = useState<string | null>(null)

  useEffect(() => {
    if (!checkInMinutes) return
    const id = window.setInterval(() => {
      setNudge(NUDGES[Math.floor(Math.random() * NUDGES.length)])
    }, checkInMinutes * 60_000)
    return () => window.clearInterval(id)
  }, [checkInMinutes])

  const activeTasks = useMemo(() => {
    const open = tasks.filter((t) => !t.parked && t.steps.some((s) => !s.done))
    return [...open].sort(
      (a, b) =>
        Math.abs(ENERGY_RANK[a.energy] - ENERGY_RANK[energy]) -
        Math.abs(ENERGY_RANK[b.energy] - ENERGY_RANK[energy]),
    )
  }, [tasks, energy])

  const parkedTasks = useMemo(() => tasks.filter((t) => t.parked), [tasks])

  const focusTask = useMemo(
    () => activeTasks.find((t) => t.id === focusId) ?? activeTasks[0] ?? null,
    [activeTasks, focusId],
  )

  const planContext = useMemo(() => {
    const lines = [`Energy right now: ${energy}. Sparks earned: ${sparks}.`]
    if (focusTask) {
      const next = focusTask.steps.find((s) => !s.done)
      lines.push(`Focusing on: "${focusTask.title}". Next step: "${next?.text ?? 'none'}".`)
    }
    for (const t of activeTasks) {
      const left = t.steps.filter((s) => !s.done).length
      lines.push(`- ${t.title} (${t.energy} energy, ${left} steps left)`)
    }
    if (parkedTasks.length) lines.push(`Parked for later: ${parkedTasks.map((t) => t.title).join(', ')}`)
    return lines.join('\n')
  }, [energy, sparks, focusTask, activeTasks, parkedTasks])

  const addTask = useCallback((b: Breakdown) => {
    const task = makeTask(b)
    setTasks((prev) => [task, ...prev])
    setFocusId(task.id)
  }, [])

  const completeStep = useCallback((taskId: string, stepId: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? { ...t, steps: t.steps.map((s) => (s.id === stepId ? { ...s, done: true } : s)) }
          : t,
      ),
    )
    setSparks((n) => n + 1)
  }, [])

  const replaceStep = useCallback((taskId: string, stepId: string, b: Breakdown) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t
        const idx = t.steps.findIndex((s) => s.id === stepId)
        if (idx === -1) return t
        const smaller = b.steps.map((s) => ({
          id: uid(),
          text: s.text,
          minutes: s.minutes,
          done: false,
        }))
        return { ...t, steps: [...t.steps.slice(0, idx), ...smaller, ...t.steps.slice(idx + 1)] }
      }),
    )
  }, [])

  const parkTask = useCallback((taskId: string) => {
    setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, parked: true } : t)))
    setFocusId(null)
  }, [])

  const unparkTask = useCallback((taskId: string) => {
    setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, parked: false } : t)))
  }, [])

  const removeTask = useCallback((taskId: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId))
  }, [])

  const claimReward = useCallback(() => {
    setSparks((n) => Math.max(0, n - reward.goal))
  }, [reward.goal])

  const value: PlannerState = {
    tasks,
    energy,
    sparks,
    reward,
    rewardReady: sparks >= reward.goal,
    checkInMinutes,
    nudge,
    focusTask,
    activeTasks,
    parkedTasks,
    planContext,
    setEnergy,
    addTask,
    completeStep,
    replaceStep,
    focusOn: setFocusId,
    parkTask,
    unparkTask,
    removeTask,
    setReward,
    claimReward,
    setCheckInMinutes,
    dismissNudge: () => setNudge(null),
  }

  return <PlannerContext value={value}>{children}</PlannerContext>
}

export function usePlanner() {
  const ctx = use(PlannerContext)
  if (!ctx) throw new Error('usePlanner must be used inside PlannerProvider')
  return ctx
}
