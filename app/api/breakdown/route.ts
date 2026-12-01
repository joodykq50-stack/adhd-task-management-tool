import { generateText, Output } from 'ai'
import { breakdownSchema } from '@/lib/planner-types'

export const maxDuration = 30

const SYSTEM = `You help people with ADHD start tasks by breaking them into tiny, low-friction steps.
Rules:
- The first step must be almost effortless (under 2 minutes) to beat task-initiation paralysis, e.g. "Open your laptop" or "Put the bag by the door".
- Each step is ONE concrete physical action that starts with a verb. No vague steps like "work on" or "plan".
- Keep steps short: max 10 words, plain language, no jargon.
- Prefer 3-6 steps. Never more than 8.
- Never add guilt, pressure, or productivity lectures.`

export async function POST(req: Request) {
  const body = (await req.json()) as { text?: unknown; mode?: unknown }
  const text = typeof body.text === 'string' ? body.text.trim().slice(0, 600) : ''
  if (!text) {
    return Response.json({ error: 'Tell me what is on your mind first.' }, { status: 400 })
  }

  const prompt =
    body.mode === 'split'
      ? `This step still feels too big to start: "${text}". Split it into 2-4 even smaller steps. Use the original step as the title.`
      : `Here is what is on my mind: "${text}". Turn it into one task with tiny steps.`

  try {
    const { output } = await generateText({
      model: 'google/gemini-3.5-flash',
      system: SYSTEM,
      prompt,
      output: Output.object({ schema: breakdownSchema }),
    })
    return Response.json(output)
  } catch (error) {
    console.error('[v0] breakdown failed', error)
    return Response.json(
      { error: 'I could not break that down just now. Try again in a moment.' },
      { status: 500 },
    )
  }
}
