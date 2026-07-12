import { describe, expect, it } from 'vitest'
import { queryKeys } from '../../../shared/api/query-keys'
describe('queryKeys', () => {
  it('scopes store-owned data and resource details by stable identifiers', () => {
    expect(
      queryKeys.catalog.products('store_1', { q: 'shirt', page: 2 }),
    ).toEqual(['catalog', 'products', 'store_1', { page: 2, q: 'shirt' }])
    expect(queryKeys.sales.detail('store_1', 'sale_1')).toEqual([
      'sales',
      'detail',
      'store_1',
      'sale_1',
    ])
  })
})
