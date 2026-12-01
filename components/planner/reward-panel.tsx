'use client'

import { useState } from 'react'
import { Gift, Pencil } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { usePlanner } from './planner-provider'

const CHECK_INS: { label: string; value: number | null }[] = [
  { label: 'Off', value: null },
  { label: '15 min', value: 15 },
  { label: '25 min', value: 25 },
  { label: '45 min', value: 45 },
]

export function RewardPanel() {
  const { sparks, reward, rewardReady, setReward, claimReward, checkInMinutes, setCheckInMinutes } =
    usePlanner()
  const [editing, setEditing] = useState(false)
  const [label, setLabel] = useState(reward.label)
  const [goal, setGoal] = useState(reward.goal)

  const progress = Math.min(sparks, reward.goal)

  return (
    <section aria-labelledby="reward-heading" className="grid gap-4 md:grid-cols-2">
      <div className="flex flex-col gap-4 rounded-2xl bg-card p-5 ring-1 ring-border">
        <div className="flex items-center justify-between gap-2">
          <h2 id="reward-heading" className="font-semibold">
            Your reward
          </h2>
          {!editing && (
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="flex items-center gap-1 rounded-full px-2 py-1 text-sm text-muted-foreground hover:bg-secondary hover:text-foreground"
            >
              <Pencil className="size-3.5" aria-hidden="true" />
              Change
            </button>
          )}
        </div>

        {editing ? (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (!label.trim()) return
              setReward({ label: label.trim(), goal })
              setEditing(false)
            }}
            className="flex flex-col gap-3"
          >
            <label className="flex flex-col gap-1 text-sm">
              <span className="text-muted-foreground">Treat yourself to</span>
              <input
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                maxLength={60}
                className="rounded-xl bg-secondary px-3 py-2 text-base focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </label>
            <label className="flex flex-col gap-1 text-sm">
              <span className="text-muted-foreground">{`After ${goal} sparks (finished steps)`}</span>
              <input
                type="range"
                min={1}
                max={12}
                value={goal}
                onChange={(e) => setGoal(Number(e.target.value))}
                className="accent-primary"
              />
            </label>
            <Button type="submit" size="sm" className="self-start rounded-full px-4">
              Save
            </Button>
          </form>
        ) : (
          <>
            <p className="text-lg font-medium text-pretty">{reward.label}</p>
            <div
              className="flex flex-wrap gap-1.5"
              role="img"
              aria-label={`${progress} of ${reward.goal} sparks`}
            >
              {Array.from({ length: reward.goal }, (_, i) => (
                <span
                  key={i}
                  className={cn(
                    'size-3 rounded-full transition-colors duration-500',
                    i < progress ? 'bg-accent' : 'bg-secondary',
                  )}
                />
              ))}
            </div>
            {rewardReady ? (
              <Button
                onClick={claimReward}
                className="self-start rounded-full bg-accent px-4 text-accent-foreground hover:bg-accent/90"
              >
                <Gift className="size-4" aria-hidden="true" />
                You earned it. Claim
              </Button>
            ) : (
              <p className="text-sm text-muted-foreground">
                {`${reward.goal - progress} more ${reward.goal - progress === 1 ? 'step' : 'steps'}. Sparks never expire.`}
              </p>
            )}
          </>
        )}
      </div>

      <fieldset className="flex flex-col gap-3 rounded-2xl bg-card p-5 ring-1 ring-border">
        <legend className="sr-only">Gentle check-ins</legend>
        <p className="font-semibold" aria-hidden="true">
          Gentle check-ins
        </p>
        <p className="text-sm leading-relaxed text-muted-foreground">
          A soft tap on the shoulder in case time slips away. Never a scolding.
        </p>
        <div className="flex flex-wrap gap-2">
          {CHECK_INS.map((opt) => {
            const active = checkInMinutes === opt.value
            return (
              <label
                key={opt.label}
                className={cn(
                  'cursor-pointer rounded-full px-3 py-1.5 text-sm transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring',
                  active ? 'bg-primary text-primary-foreground' : 'bg-secondary hover:bg-border',
                )}
              >
                <input
                  type="radio"
                  name="checkin"
                  checked={active}
                  onChange={() => setCheckInMinutes(opt.value)}
                  className="sr-only"
                />
                {opt.label}
              </label>
            )
          })}
        </div>
      </fieldset>
    </section>
  )
}
