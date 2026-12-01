'use client'

import { useState } from 'react'
import { Loader2, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { Breakdown } from '@/lib/planner-types'
import { usePlanner } from './planner-provider'

export function BrainDump() {
  const { addTask } = usePlanner()
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit() {
    const value = text.trim()
    if (!value || loading) return
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/breakdown', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: value }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      addTask(data as Breakdown)
      setText('')
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : 'Something went sideways. Try again?')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section aria-labelledby="dump-heading" className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <h2 id="dump-heading" className="text-lg font-semibold">
          Brain dump
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Type it messy. I will turn it into tiny steps so you do not have to.
        </p>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
        className="flex flex-col gap-3 rounded-2xl bg-card p-3 ring-1 ring-border focus-within:ring-2 focus-within:ring-ring"
      >
        <label htmlFor="dump" className="sr-only">
          What is on your mind?
        </label>
        <textarea
          id="dump"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              if (e.nativeEvent.isComposing || e.keyCode === 229) return
              e.preventDefault()
              submit()
            }
          }}
          rows={2}
          maxLength={600}
          placeholder="ugh I need to do my taxes and also call the dentist…"
          className="min-h-16 resize-none bg-transparent px-2 py-1 leading-relaxed placeholder:text-muted-foreground focus:outline-none"
        />
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">Enter to break it down</p>
          <Button type="submit" disabled={loading || !text.trim()} className="rounded-full px-5">
            {loading ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Sparkles className="size-4" aria-hidden="true" />
            )}
            {loading ? 'Breaking it down…' : 'Make it tiny'}
          </Button>
        </div>
      </form>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </section>
  )
}
