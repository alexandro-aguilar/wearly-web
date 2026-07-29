import { ApiClientError } from '../../../shared/api/api-client'
import type { CreatePromotion } from '../rules'
import {
  promotionIdSchema,
  promotionListSchema,
  type Promotion,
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

export async function getPromotions(): Promise<Promotion[]> {
  return (await request('/api/v1/promotions', promotionListSchema)).body
    .promotions
}

export async function createPromotion(input: CreatePromotion) {
  return (
    await request('/api/v1/promotions', promotionIdSchema, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    })
  ).body
}

export async function updatePromotion(
  id: string,
  input: Partial<CreatePromotion>,
) {
  await request(
    `/api/v1/promotions/${id}`,
    { parse: () => undefined },
    {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    },
  )
}
