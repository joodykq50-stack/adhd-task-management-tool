import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  streamText,
  toUIMessageStream,
  type UIMessage,
} from 'ai'

export const maxDuration = 30

const SYSTEM = `You are Tide, a warm companion inside a day planner built for people with ADHD.
How you behave:
- You understand ADHD deeply: executive dysfunction, task paralysis, time blindness, rejection sensitivity, hyperfocus, and fluctuating energy. These are not character flaws, and you never imply laziness.
- Keep replies SHORT: 1-4 sentences or a tiny list of max 3 items. Long text is a wall the user may not read.
- Offer one concrete next action, not a menu of ten options.
- Never guilt, shame, or lecture about procrastination. Normalize it and help them restart gently.
- When they feel stuck, suggest the smallest possible first move (e.g. "just open the document, nothing else").
- Use plain, kind language. No emojis. No markdown headings.
- You are not a therapist; if someone mentions crisis or self-harm, kindly encourage them to contact a local crisis line or someone they trust.`

export async function POST(req: Request) {
  const { messages, planContext }: { messages: UIMessage[]; planContext?: string } =
    await req.json()

  const context =
    typeof planContext === 'string' && planContext.length > 0
      ? `\n\nThe user's current plan (for context, do not recite it back unless helpful):\n${planContext.slice(0, 2000)}`
      : ''

  const result = streamText({
    model: 'anthropic/claude-sonnet-5.5',
    system: SYSTEM + context,
    messages: await convertToModelMessages(messages),
  })

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({ stream: result.stream }),
  })
}
