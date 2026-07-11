import { z } from 'zod'

const environmentSchema = z.object({
  VITE_API_BASE_URL: z
    .string()
    .url()
    .transform((url) => url.replace(/\/+$/, '')),
})

export type Environment = z.infer<typeof environmentSchema>

export function readEnvironment(input: unknown): Environment {
  return environmentSchema.parse(input)
}
