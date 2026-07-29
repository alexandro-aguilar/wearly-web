import { z } from 'zod'

const conditionSchema = z.object({
  field: z.enum(['category', 'productId', 'variantId', 'quantity', 'brand']),
  operator: z.enum(['EQUALS', 'IN', 'GREATER_THAN_OR_EQUAL']),
  value: z.union([z.string(), z.number(), z.array(z.string())]),
})
const actionSchema = z.object({
  type: z.enum([
    'SET_FIXED_PRICE',
    'PERCENTAGE_DISCOUNT',
    'FIXED_DISCOUNT',
    'CHEAPEST_ITEM_DISCOUNT',
  ]),
  value: z.number(),
})

export const promotionSchema = z.object({
  id: z.string(),
  storeId: z.string(),
  name: z.string(),
  description: z.string().nullable().optional(),
  type: z.enum([
    'FIXED_COMBO',
    'MIXED_COMBO',
    'PERCENTAGE_DISCOUNT',
    'BUY_X_GET_Y',
  ]),
  conditions: z.array(conditionSchema),
  actions: z.array(actionSchema).length(1),
  startsAt: z.string().datetime().nullable().optional(),
  endsAt: z.string().datetime().nullable().optional(),
  priority: z.number().int(),
  active: z.boolean(),
})
export const promotionListSchema = z.object({
  body: z.object({ promotions: z.array(promotionSchema) }),
})
export const promotionIdSchema = z.object({
  body: z.object({ id: z.string() }),
})
export type Promotion = z.infer<typeof promotionSchema>
