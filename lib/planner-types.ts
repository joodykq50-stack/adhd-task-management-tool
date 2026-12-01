import { z } from 'zod'

export type Energy = 'low' | 'medium' | 'high'

export type Step = {
  id: string
  text: string
  minutes: number
  done: boolean
}

export type Task = {
  id: string
  title: string
  energy: Energy
  steps: Step[]
  parked: boolean
}

export const breakdownSchema = z.object({
  title: z.string().describe('A short, friendly name for the task (max 6 words)'),
  energy: z
    .enum(['low', 'medium', 'high'])
    .describe('How much mental energy this task needs overall'),
  steps: z
    .array(
      z.object({
        text: z
          .string()
          .describe('One tiny, concrete, physical action starting with a verb. Max 10 words.'),
        minutes: z.number().int().min(1).max(15).describe('Realistic minutes, 1-15'),
      }),
    )
    .min(1)
    .max(8),
})

export type Breakdown = z.infer<typeof breakdownSchema>
