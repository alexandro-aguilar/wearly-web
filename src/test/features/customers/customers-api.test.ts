import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'

import {
  getCustomer,
  getCustomerSales,
  getCustomers,
} from '../../../features/customers/api/customers'
import { ApiClientError } from '../../../shared/api/api-client'
import { server } from '../../msw/server'

describe('customers API', () => {
  it('validates list, detail, and history responses at the API boundary', async () => {
    server.use(
      http.get('*/api/v1/customers', () =>
        HttpResponse.json({
          items: [{ id: 'customer_1', name: 'Ada Lovelace' }],
          page: 1,
          pageSize: 25,
          total: 1,
        }),
      ),
      http.get('*/api/v1/customers/customer_1', () =>
        HttpResponse.json({
          id: 'customer_1',
          name: 'Ada Lovelace',
          totalPurchases: '125.00',
        }),
      ),
      http.get('*/api/v1/customers/customer_1/sales', () =>
        HttpResponse.json({
          items: [
            {
              id: 'sale_1',
              createdAt: '2026-07-29T12:00:00.000Z',
              total: '125.00',
            },
          ],
          page: 1,
          pageSize: 25,
          total: 1,
        }),
      ),
    )

    await expect(getCustomers({ page: 1, q: 'Ada' })).resolves.toMatchObject({
      total: 1,
    })
    await expect(getCustomer('customer_1')).resolves.toMatchObject({
      name: 'Ada Lovelace',
    })
    await expect(getCustomerSales('customer_1')).resolves.toMatchObject({
      total: 1,
    })
  })

  it('returns a safe not-found result and never exposes a raw API error', async () => {
    server.use(
      http.get('*/api/v1/customers/missing', () =>
        HttpResponse.json(
          {
            error: {
              code: 'NOT_FOUND',
              message: 'Ada Lovelace does not exist',
            },
          },
          { status: 404 },
        ),
      ),
      http.get('*/api/v1/customers', () =>
        HttpResponse.json(
          { error: { code: 'INTERNAL_ERROR', message: 'Ada private details' } },
          { status: 500 },
        ),
      ),
    )

    await expect(getCustomer('missing')).resolves.toBeNull()
    const error = await getCustomers({ page: 1 }).catch(
      (caught: unknown) => caught,
    )
    expect(error).toBeInstanceOf(ApiClientError)
    expect(error).toMatchObject({
      userMessage: 'We could not load customers. Please try again.',
    })
    expect(String(error)).not.toContain('Ada private details')
  })
})
