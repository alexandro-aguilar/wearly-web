import { z } from 'zod'

export const selectorFieldSchema = z.enum([
  'category',
  'productId',
  'variantId',
  'brand',
])
export const promotionTypeSchema = z.enum([
  'FIXED_COMBO',
  'MIXED_COMBO',
  'PERCENTAGE_DISCOUNT',
  'BUY_X_GET_Y',
])

export type PromotionType = z.infer<typeof promotionTypeSchema>

export type PromotionFormValues = {
  active: boolean
  actionKind?: 'PERCENTAGE_DISCOUNT' | 'FIXED_DISCOUNT'
  actionValue: string
  description?: string
  endsAt?: string
  name: string
  priority: string
  quantity?: string
  secondSelectorField?: z.infer<typeof selectorFieldSchema>
  secondSelectorValue?: string
  selectorField?: z.infer<typeof selectorFieldSchema>
  selectorValue?: string
  startsAt?: string
  type: PromotionType
}

export type PromotionCondition =
  | {
      field: z.infer<typeof selectorFieldSchema>
      operator: 'EQUALS'
      value: string
    }
  | { field: 'quantity'; operator: 'GREATER_THAN_OR_EQUAL'; value: number }

export type CreatePromotion = {
  active: boolean
  actions: [
    {
      type:
        | 'SET_FIXED_PRICE'
        | 'PERCENTAGE_DISCOUNT'
        | 'FIXED_DISCOUNT'
        | 'CHEAPEST_ITEM_DISCOUNT'
      value: number
    },
  ]
  conditions: PromotionCondition[]
  description?: string
  endsAt?: string
  name: string
  priority: number
  startsAt?: string
  type: PromotionType
}

function required(value: string | undefined, message: string) {
  if (!value?.trim()) throw new Error(message)
  return value.trim()
}

function numeric(value: string, message: string, minimum = 0) {
  const result = Number(value)
  if (!Number.isFinite(result) || result < minimum) throw new Error(message)
  return result
}

function quantity(value: string | undefined) {
  const result = numeric(value ?? '', 'Enter a positive whole quantity.', 1)
  if (!Number.isInteger(result))
    throw new Error('Enter a positive whole quantity.')
  return {
    field: 'quantity' as const,
    operator: 'GREATER_THAN_OR_EQUAL' as const,
    value: result,
  }
}

function selector(
  field: PromotionFormValues['selectorField'],
  value: string | undefined,
) {
  return {
    field: field ?? 'category',
    operator: 'EQUALS' as const,
    value: required(value, 'Choose a selector value.'),
  }
}

function optionalSelector(values: PromotionFormValues) {
  return values.selectorValue?.trim()
    ? [selector(values.selectorField, values.selectorValue)]
    : []
}

function toIso(value: string | undefined) {
  if (!value) return undefined
  const date = new Date(value)
  if (Number.isNaN(date.getTime()))
    throw new Error('Enter a valid date and time.')
  return date.toISOString()
}

export function buildPromotion(values: PromotionFormValues): CreatePromotion {
  const startsAt = toIso(values.startsAt)
  const endsAt = toIso(values.endsAt)
  if (startsAt && endsAt && startsAt > endsAt) {
    throw new Error('End date must be on or after the start date.')
  }

  const base = {
    name: required(values.name, 'Enter a promotion name.'),
    ...(values.description?.trim()
      ? { description: values.description.trim() }
      : {}),
    type: values.type,
    priority: numeric(values.priority, 'Enter a whole-number priority.'),
    active: values.active,
    ...(startsAt ? { startsAt } : {}),
    ...(endsAt ? { endsAt } : {}),
  }
  if (!Number.isInteger(base.priority))
    throw new Error('Enter a whole-number priority.')

  switch (values.type) {
    case 'FIXED_COMBO':
      return {
        ...base,
        conditions: [
          selector(values.selectorField, values.selectorValue),
          quantity(values.quantity),
        ],
        actions: [
          {
            type: 'SET_FIXED_PRICE',
            value: numeric(
              values.actionValue,
              'Enter a non-negative fixed price.',
            ),
          },
        ],
      }
    case 'MIXED_COMBO':
      return {
        ...base,
        conditions: [
          selector(values.selectorField, values.selectorValue),
          selector(values.secondSelectorField, values.secondSelectorValue),
        ],
        actions: [
          {
            type: 'SET_FIXED_PRICE',
            value: numeric(
              values.actionValue,
              'Enter a non-negative fixed price.',
            ),
          },
        ],
      }
    case 'PERCENTAGE_DISCOUNT': {
      const actionType = values.actionKind ?? 'PERCENTAGE_DISCOUNT'
      const actionValue = numeric(
        values.actionValue,
        actionType === 'PERCENTAGE_DISCOUNT'
          ? 'Enter a percentage from 0 to 100.'
          : 'Enter a non-negative fixed discount.',
      )
      if (actionType === 'PERCENTAGE_DISCOUNT' && actionValue > 100)
        throw new Error('Enter a percentage from 0 to 100.')
      return {
        ...base,
        conditions: [selector(values.selectorField, values.selectorValue)],
        actions: [{ type: actionType, value: actionValue }],
      }
    }
    case 'BUY_X_GET_Y': {
      const conditions = [
        quantity(values.quantity),
        ...optionalSelector(values),
      ]
      const actionValue = numeric(
        values.actionValue,
        'Enter a percentage from 0 to 100.',
      )
      if (actionValue > 100)
        throw new Error('Enter a percentage from 0 to 100.')
      return {
        ...base,
        conditions,
        actions: [{ type: 'CHEAPEST_ITEM_DISCOUNT', value: actionValue }],
      }
    }
  }
}

export function promotionSummary(values: PromotionFormValues) {
  try {
    const promotion = buildPromotion(values)
    const action = promotion.actions[0]
    const conditions = promotion.conditions
      .map((condition) =>
        condition.field === 'quantity'
          ? `at least ${condition.value} items`
          : `${condition.field} is ${condition.value}`,
      )
      .join(' and ')
    return `${promotion.name}: when ${conditions}, apply ${action.type.toLowerCase().replaceAll('_', ' ')} of ${action.value}.`
  } catch {
    return 'Complete the required fields to preview this rule.'
  }
}
