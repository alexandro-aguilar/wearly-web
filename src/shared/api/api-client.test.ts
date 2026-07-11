import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { z } from 'zod'

import { server } from '../../test/msw/server'
import { ApiClient, ApiClientError } from './api-client'

const client = new ApiClient('https://api.example.test')

describe('ApiClient', () => {
  it('validates a successful response against its supplied schema', async () => {
    server.use(
      http.get('https://api.example.test/api/v1/session', () =>
        HttpResponse.json({ role: 'CASHIER' }),
      ),
    )

    await expect(
      client.get('/api/v1/session', z.object({ role: z.string() })),
    ).resolves.toEqual({ role: 'CASHIER' })
  })

  it('rejects an invalid successful response instead of leaking untrusted data', async () => {
    server.use(
      http.get('https://api.example.test/api/v1/session', () =>
        HttpResponse.json({ role: 42 }),
      ),
    )

    await expect(
      client.get('/api/v1/session', z.object({ role: z.string() })),
    ).rejects.toThrow('invalid response')
  })

  it('normalizes a documented API error without exposing its raw message', async () => {
    server.use(
      http.post('https://api.example.test/api/v1/sales', () =>
        HttpResponse.json(
          {
            error: {
              code: 'STALE_PRICING',
              message: 'Internal pricing implementation detail',
              requestId: 'req_123',
            },
          },
          { status: 409 },
        ),
      ),
    )

    const error = await client
      .post(
        '/api/v1/sales',
        { quoteId: 'quote_1' },
        z.object({ id: z.string() }),
      )
      .catch((caught: unknown) => caught)

    expect(error).toBeInstanceOf(ApiClientError)
    expect(error).toMatchObject({
      code: 'STALE_PRICING',
      status: 409,
      requestId: 'req_123',
      userMessage: 'We could not complete that request. Please try again.',
    })
  })
})
