import { beforeEach, describe, expect, it } from 'vitest'

import { useCartStore } from '../../../features/sales/cart-store'

describe('cart store', () => {
  beforeEach(() => {
    useCartStore.getState().clear()
  })

  it('merges a re-added variant and keeps cart state store-scoped', () => {
    useCartStore.getState().add({
      variantId: 'variant_1',
      productName: 'Linen shirt',
      sku: 'SHIRT-LINEN-M',
    })
    useCartStore.getState().add({
      variantId: 'variant_1',
      productName: 'Linen shirt',
      sku: 'SHIRT-LINEN-M',
    })

    expect(useCartStore.getState().items).toEqual([
      {
        variantId: 'variant_1',
        productName: 'Linen shirt',
        sku: 'SHIRT-LINEN-M',
        quantity: 2,
      },
    ])
  })

  it('removes invalid quantity changes instead of leaving a zero-quantity line', () => {
    useCartStore.getState().add({
      variantId: 'variant_1',
      productName: 'Linen shirt',
      sku: 'SHIRT-LINEN-M',
    })

    useCartStore.getState().setQuantity('variant_1', 0)

    expect(useCartStore.getState().items).toEqual([])
  })
})
