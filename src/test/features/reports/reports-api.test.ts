import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'

import {
  getBestSellers,
  getLowStock,
  getSalesOverview,
} from '../../../features/reports/api/reports'
import { server } from '../../msw/server'

describe('reports API', () => {
  it('uses backend-owned report periods and validates each response', async () => {
    server.use(
      http.get('*/api/v1/reports/sales-overview', ({ request }) => {
        const url = new URL(request.url)
        expect(url.searchParams.get('from')).toBe('2026-07-01')
        expect(url.searchParams.get('timeZone')).toBe('America/Merida')
        return HttpResponse.json({
          body: {
            meta: {
              currency: 'USD',
              period: { from: '2026-07-01', to: '2026-07-07' },
              storeId: 'store_1',
              timeZone: 'America/Merida',
            },
            series: [],
            totals: {
              discount: 0,
              itemQuantity: 0,
              saleCount: 0,
              subtotal: 0,
              tax: 0,
              total: 0,
            },
          },
        })
      }),
      http.get('*/api/v1/reports/best-sellers', () =>
        HttpResponse.json({
          body: {
            items: [],
            meta: {
              currency: 'USD',
              period: { from: '2026-07-01', to: '2026-07-07' },
              storeId: 'store_1',
              timeZone: 'America/Merida',
            },
          },
        }),
      ),
      http.get('*/api/v1/reports/low-stock', () =>
        HttpResponse.json({
          body: {
            items: [],
            meta: { currency: 'USD', storeId: 'store_1', timeZone: 'UTC' },
          },
        }),
      ),
    )

    const criteria = {
      from: '2026-07-01',
      timeZone: 'America/Merida',
      to: '2026-07-07',
    }
    await expect(getSalesOverview(criteria)).resolves.toMatchObject({
      totals: { saleCount: 0 },
    })
    await expect(getBestSellers(criteria)).resolves.toMatchObject({ items: [] })
    await expect(getLowStock()).resolves.toMatchObject({ items: [] })
  })
})
