'use client'

import { useEffect, useRef, useState } from 'react'
import { useChat } from '@ai-sdk/react'
import type { UIMessage } from 'ai'
import { ArrowUp, Loader2, Square, Volume2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useSpeaker } from '@/hooks/use-speaker'
import { usePlanner } from './planner-provider'

const QUICK_PROMPTS = [
  'I can’t make myself start',
  'Everything feels like too much',
  'I lost the whole morning',
  'Help me pick one thing',
]

function textOf(message: UIMessage) {
  return message.parts
    .map((p) => (p.type === 'text' ? p.text : ''))
    .join('')
    .trim()
}

export function AssistantPanel() {
  const { planContext } = usePlanner()
  const [input, setInput] = useState('')
  const [autoRead, setAutoRead] = useState(false)
  const { speak, stop, playingId, loadingId, error: audioError } = useSpeaker()
  const scrollRef = useRef<HTMLDivElement>(null)
  const autoReadRef = useRef(autoRead)
  autoReadRef.current = autoRead

  const { messages, sendMessage, status, error } = useChat({
    onFinish: ({ message, isError, isAbort }) => {
      if (autoReadRef.current && !isError && !isAbort) {
        const text = textOf(message)
        if (text) speak(message.id, text)
      }
    },
  })

  const busy = status === 'submitted' || status === 'streaming'

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages])

  function send(text: string) {
    const value = text.trim()
    if (!value || busy) return
    sendMessage({ text: value }, { body: { planContext } })
    setInput('')
  }

  return (
    <aside
      aria-labelledby="assistant-heading"
      className="flex h-[640px] flex-col overflow-hidden rounded-3xl bg-card ring-1 ring-border lg:h-[calc(100dvh-4rem)]"
    >
      <div className="flex items-center justify-between gap-3 border-b px-5 py-4">
        <div className="flex flex-col">
          <h2 id="assistant-heading" className="font-semibold">
            Tide
          </h2>
          <p className="text-xs text-muted-foreground">Your no-judgment companion</p>
        </div>
        <label className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground">
          <span>Read aloud</span>
          <button
            type="button"
            role="switch"
            aria-checked={autoRead}
            onClick={() => {
              if (autoRead) stop()
              setAutoRead((v) => !v)
            }}
            className={cn(
              'relative h-6 w-10 rounded-full transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
              autoRead ? 'bg-primary' : 'bg-secondary ring-1 ring-border',
            )}
          >
            <span
              className={cn(
                'absolute top-1 left-1 size-4 rounded-full bg-card shadow-sm transition-transform',
                autoRead && 'translate-x-4',
              )}
            />
          </button>
        </label>
      </div>

      <div ref={scrollRef} className="flex flex-1 flex-col gap-4 overflow-y-auto px-5 py-5" aria-live="polite">
        {messages.length === 0 && (
          <div className="flex flex-col gap-4">
            <p className="leading-relaxed text-pretty">
              Hey. I know how ADHD brains work, so nothing you say here will surprise me. What is
              going on right now?
            </p>
            <div className="flex flex-col gap-2">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => send(q)}
                  className="rounded-2xl bg-secondary px-4 py-2.5 text-left text-sm hover:bg-border"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m) => {
          const text = textOf(m)
          if (m.role === 'user') {
            return (
              <div
                key={m.id}
                className="max-w-[85%] self-end rounded-2xl rounded-br-md bg-primary px-4 py-2.5 leading-relaxed text-primary-foreground"
              >
                {text}
              </div>
            )
          }
          const isPlaying = playingId === m.id
          const isLoading = loadingId === m.id
          return (
            <div key={m.id} className="flex max-w-[92%] flex-col gap-1.5 self-start">
              <p className="leading-relaxed whitespace-pre-wrap">{text}</p>
              {text && !(busy && m.id === messages.at(-1)?.id) && (
                <button
                  type="button"
                  onClick={() => (isPlaying ? stop() : speak(m.id, text))}
                  disabled={isLoading}
                  className="flex items-center gap-1.5 self-start rounded-full px-2 py-1 text-xs text-muted-foreground hover:bg-secondary hover:text-foreground"
                >
                  {isLoading ? (
                    <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                  ) : isPlaying ? (
                    <Square className="size-3.5" aria-hidden="true" />
                  ) : (
                    <Volume2 className="size-3.5" aria-hidden="true" />
                  )}
                  {isLoading ? 'Loading audio' : isPlaying ? 'Stop' : 'Listen'}
                </button>
              )}
            </div>
          )
        })}

        {status === 'submitted' && (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            Thinking with you…
          </p>
        )}
        {error && (
          <p role="alert" className="text-sm text-destructive">
            I lost my train of thought. Mind sending that again?
          </p>
        )}
        {audioError && <p className="text-sm text-muted-foreground">{audioError}</p>}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          send(input)
        }}
        className="flex items-end gap-2 border-t p-3"
      >
        <label htmlFor="assistant-input" className="sr-only">
          Message Tide
        </label>
        <textarea
          id="assistant-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              if (e.nativeEvent.isComposing || e.keyCode === 229) return
              e.preventDefault()
              send(input)
            }
          }}
          rows={1}
          placeholder="Say anything…"
          className="max-h-32 min-h-11 flex-1 resize-none rounded-2xl bg-secondary px-4 py-2.5 leading-relaxed placeholder:text-muted-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        <Button
          type="submit"
          size="icon"
          disabled={busy || !input.trim()}
          className="size-11 shrink-0 rounded-full"
          aria-label="Send message"
        >
          <ArrowUp className="size-5" aria-hidden="true" />
        </Button>
      </form>
    </aside>
  )
}
