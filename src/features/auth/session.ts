import { z } from 'zod'

import type { Role } from './permissions'

const roleSchema = z.enum(['ADMIN', 'MANAGER', 'CASHIER'])

export const sessionSchema = z.object({
  user: z.object({ id: z.string(), displayName: z.string() }),
  role: roleSchema,
  store: z.object({
    id: z.string(),
    name: z.string(),
    currency: z.string(),
    timeZone: z.string(),
  }),
  availableStores: z.array(z.object({ id: z.string(), name: z.string() })),
})

export type Session = z.infer<typeof sessionSchema>
export type { Role }
