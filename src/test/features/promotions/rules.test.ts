import { describe, expect, it } from 'vitest'

import {
  buildPromotion,
  promotionSummary,
} from '../../../features/promotions/rules'

describe('buildPromotion', () => {
  it('builds the backend-valid fixed-combo DTO and a readable summary', () => {
    const promotion = buildPromotion({
      name: 'Two tops for 499',
      type: 'FIXED_COMBO',
      selectorField: 'category',
      selectorValue: 'tops',
      quantity: '2',
      actionValue: '499',
      priority: '20',
      active: true,
    })

    expect(promotion).toMatchObject({
      name: 'Two tops for 499',
      type: 'FIXED_COMBO',
      conditions: [
        { field: 'category', operator: 'EQUALS', value: 'tops' },
        { field: 'quantity', operator: 'GREATER_THAN_OR_EQUAL', value: 2 },
      ],
      actions: [{ type: 'SET_FIXED_PRICE', value: 499 }],
      priority: 20,
    })
  })

  it('rejects an end date before the start date', () => {
    expect(() =>
      buildPromotion({
        name: 'Weekend offer',
        type: 'PERCENTAGE_DISCOUNT',
        selectorField: 'brand',
        selectorValue: 'brand_1',
        actionValue: '20',
        priority: '1',
        active: true,
        startsAt: '2026-08-02T10:00',
        endsAt: '2026-08-01T10:00',
      }),
    ).toThrow('End date must be on or after the start date.')
  })

  it.each([
    [
      'mixed combo',
      {
        name: 'Top and trousers for 899',
        type: 'MIXED_COMBO' as const,
        selectorField: 'category' as const,
        selectorValue: 'tops',
        secondSelectorField: 'category' as const,
        secondSelectorValue: 'trousers',
        actionValue: '899',
        priority: '10',
        active: true,
      },
      ['category', 'category'],
      'SET_FIXED_PRICE',
    ],
    [
      'percentage discount',
      {
        name: 'Jackets discount',
        type: 'PERCENTAGE_DISCOUNT' as const,
        selectorField: 'brand' as const,
        selectorValue: 'outerwear',
        actionKind: 'PERCENTAGE_DISCOUNT' as const,
        actionValue: '20',
        priority: '1',
        active: true,
      },
      ['brand'],
      'PERCENTAGE_DISCOUNT',
    ],
    [
      'buy x get y',
      {
        name: 'Buy three, save on one',
        type: 'BUY_X_GET_Y' as const,
        quantity: '3',
        actionValue: '100',
        priority: '1',
        active: true,
      },
      ['quantity'],
      'CHEAPEST_ITEM_DISCOUNT',
    ],
  ])(
    'builds the backend-valid %s rule shape',
    (_, values, fields, actionType) => {
      const promotion = buildPromotion(values)

      expect(promotion.conditions.map((condition) => condition.field)).toEqual(
        fields,
      )
      expect(promotion.actions[0]?.type).toBe(actionType)
      expect(promotion.actions[0]?.value).toEqual(expect.any(Number))
    },
  )

  it('renders a readable summary without inferring eligibility', () => {
    expect(
      promotionSummary({
        name: 'Jackets discount',
        type: 'PERCENTAGE_DISCOUNT',
        selectorField: 'category',
        selectorValue: 'jackets',
        actionKind: 'PERCENTAGE_DISCOUNT',
        actionValue: '20',
        priority: '1',
        active: true,
      }),
    ).toBe(
      'Jackets discount: when category is jackets, apply percentage discount of 20.',
    )
  })
})
