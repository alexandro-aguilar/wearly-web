import { ApiClientError } from '../../../shared/api/api-client'
import type { CartItem, ManualDiscount } from '../cart-store'
import {
  checkoutQuoteSchema,
  idempotencyStatusSchema,
  saleSchema,
  variantPageSchema,
  type Sale,
} from './schema'

async function request<T>(
  path: string,
  schema: { parse: (value: unknown) => T },
  init?: RequestInit,
): Promise<T> {
  let response: Response
  try {
    response = await fetch(path, { credentials: 'include', ...init })
  } catch {
    throw new ApiClientError({
      code: 'NETWORK_ERROR',
      status: 0,
      userMessage:
        'We could not reach Wearly. Check your connection and try again.',
    })
  }
  const payload: unknown = await response.json().catch(() => undefined)
  if (!response.ok) {
    const code =
      typeof payload === 'object' &&
      payload !== null &&
      'error' in payload &&
      typeof payload.error === 'object' &&
      payload.error !== null &&
      'code' in payload.error &&
      typeof payload.error.code === 'string'
        ? payload.error.code
        : 'UNEXPECTED_RESPONSE'
    throw new ApiClientError({
      code,
      status: response.status,
      userMessage: 'We could not complete that request. Please try again.',
    })
  }
  return schema.parse(payload)
}

function queryPath(
  path: string,
  parameters: Record<string, string | undefined>,
) {
  const search = new URLSearchParams()
  Object.entries(parameters).forEach(
    ([key, value]) => value && search.set(key, value),
  )
  const query = search.toString()
  return query ? `${path}?${query}` : path
}

export const getSellableVariants = (query: string) =>
  request(
    queryPath('/api/v1/variants', {
      q: query,
      barcode: query,
      page: '1',
      pageSize: '24',
    }),
    variantPageSchema,
  )

export const getCheckoutQuote = (
  items: CartItem[],
  manualDiscount?: ManualDiscount,
) =>
  request('/api/v1/checkout/quote', checkoutQuoteSchema, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      items: items.map(({ variantId, quantity }) => ({ variantId, quantity })),
      ...(manualDiscount ? { manualDiscount } : {}),
    }),
  })

export const createCashSale = (
  quoteId: string,
  idempotencyKey: string,
  tenderedAmount?: string,
) =>
  request('/api/v1/sales', saleSchema, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Idempotency-Key': idempotencyKey,
    },
    body: JSON.stringify({
      quoteId,
      paymentMethod: 'CASH',
      ...(tenderedAmount ? { tenderedAmount } : {}),
    }),
  })

export async function getIdempotencyStatus(
  idempotencyKey: string,
): Promise<Sale | undefined> {
  const result = await request(
    `/api/v1/sales/idempotency/${idempotencyKey}`,
    idempotencyStatusSchema,
  )
  return result.status === 'COMPLETED' ? result.sale : undefined
}

export const getSale = (saleId: string) =>
  request(`/api/v1/sales/${saleId}`, saleSchema)
