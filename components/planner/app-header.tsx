'use client'

import { BatteryLow, BatteryMedium, BatteryFull } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Energy } from '@/lib/planner-types'
import { usePlanner } from './planner-provider'

const OPTIONS: { value: Energy; label: string; Icon: typeof BatteryLow }[] = [
  { value: 'low', label: 'Low', Icon: BatteryLow },
  { value: 'medium', label: 'Okay', Icon: BatteryMedium },
  { value: 'high', label: 'Charged', Icon: BatteryFull },
]

export function AppHeader() {
  const { energy, setEnergy } = usePlanner()

  return (
    <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="flex flex-col gap-1">
        <p className="text-sm font-medium tracking-wide text-primary">Tidepool</p>
        <h1 className="text-2xl font-semibold text-balance md:text-3xl">
          One small thing at a time.
        </h1>
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm text-muted-foreground">How is your energy right now?</legend>
        <div className="flex gap-1 rounded-full bg-secondary p-1">
          {OPTIONS.map(({ value, label, Icon }) => {
            const active = energy === value
            return (
              <label
                key={value}
                className={cn(
                  'flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-sm transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring',
                  active
                    ? 'bg-card text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <input
                  type="radio"
                  name="energy"
                  value={value}
                  checked={active}
                  onChange={() => setEnergy(value)}
                  className="sr-only"
                />
                <Icon className="size-4" aria-hidden="true" />
                {label}
              </label>
            )
          })}
        </div>
      </fieldset>
    </header>
  )
}
