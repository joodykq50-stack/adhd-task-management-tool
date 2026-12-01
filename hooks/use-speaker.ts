'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

export function useSpeaker() {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const urlRef = useRef<string | null>(null)
  const [playingId, setPlayingId] = useState<string | null>(null)
  const [loadingId, setLoadingId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const cleanup = useCallback(() => {
    audioRef.current?.pause()
    audioRef.current = null
    if (urlRef.current) URL.revokeObjectURL(urlRef.current)
    urlRef.current = null
  }, [])

  const stop = useCallback(() => {
    cleanup()
    setPlayingId(null)
  }, [cleanup])

  const speak = useCallback(
    async (id: string, text: string) => {
      stop()
      setError(null)
      setLoadingId(id)
      try {
        const res = await fetch('/api/speak', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text }),
        })
        if (!res.ok) throw new Error('Audio unavailable')
        const url = URL.createObjectURL(await res.blob())
        urlRef.current = url
        const audio = new Audio(url)
        audioRef.current = audio
        audio.onended = () => stop()
        setPlayingId(id)
        await audio.play()
      } catch {
        setError('Audio is unavailable right now.')
        stop()
      } finally {
        setLoadingId(null)
      }
    },
    [stop],
  )

  useEffect(() => cleanup, [cleanup])

  return { speak, stop, playingId, loadingId, error }
}
