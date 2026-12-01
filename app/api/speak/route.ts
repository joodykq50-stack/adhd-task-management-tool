import { gateway, generateSpeech } from 'ai'

export const maxDuration = 30

export async function POST(req: Request) {
  const body = (await req.json()) as { text?: unknown }
  const text = typeof body.text === 'string' ? body.text.trim().slice(0, 1500) : ''
  if (!text) {
    return Response.json({ error: 'Nothing to read aloud.' }, { status: 400 })
  }

  try {
    const { audio } = await generateSpeech({
      model: gateway.speech('openai/tts-1'),
      text,
      voice: 'nova',
    })
    return new Response(audio.uint8Array, {
      headers: {
        'Content-Type': audio.mediaType || 'audio/mpeg',
        'Cache-Control': 'no-store',
      },
    })
  } catch (error) {
    console.error('[v0] speech failed', error)
    return Response.json({ error: 'Audio is unavailable right now.' }, { status: 500 })
  }
}
