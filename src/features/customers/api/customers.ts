import { ApiClientError } from '../../../shared/api/api-client'
import {
  customerPageSchema,
  customerSalePageSchema,
  customerSchema,
  type Customer,
  type CustomerPage,
  type CustomerSalePage,
} from './schema'

export type CustomerCriteria = {
  page: number
  q?: string
}

function customerUrl(path: string, criteria?: CustomerCriteria) {
  const url = new URL(path, window.location.origin)
  if (criteria) {
    url.searchParams.set('page', String(criteria.page))
    if (criteria.q) url.searchParams.set('q', criteria.q)
  }
  return `${url.pathname}${url.search}`
}

async function request<T>(
  path: string,
  schema: {
    safeParse: (
      value: unknown,
    ) => { data: T; success: true } | { success: false }
  },
): Promise<T> {
  let response: Response
  try {
    response = await fetch(path, { credentials: 'include' })
  } catch {
    throw new ApiClientError({
      code: 'NETWORK_ERROR',
      status: 0,
      userMessage: 'We could not load customers. Please try again.',
    })
  }

  const payload: unknown = await response.json().catch(() => undefined)
  if (!response.ok) {
    throw new ApiClientError({
      code: 'UNEXPECTED_RESPONSE',
      status: response.status,
      userMessage: 'We could not load customers. Please try again.',
    })
  }

  const parsed = schema.safeParse(payload)
  if (!parsed.success) {
    throw new ApiClientError({
      code: 'INVALID_RESPONSE',
      status: response.status,
      userMessage: 'We could not load customers. Please try again.',
    })
  }
  return parsed.data
}

export const getCustomers = (
  criteria: CustomerCriteria,
): Promise<CustomerPage> =>
  request(customerUrl('/api/v1/customers', criteria), customerPageSchema)

export async function getCustomer(
  customerId: string,
): Promise<Customer | null> {
  const response = await fetch(customerUrl(`/api/v1/customers/${customerId}`), {
    credentials: 'include',
  })
  if (response.status === 404) return null

  const payload: unknown = await response.json().catch(() => undefined)
  if (!response.ok) {
    throw new ApiClientError({
      code: 'UNEXPECTED_RESPONSE',
      status: response.status,
      userMessage: 'We could not load this customer. Please try again.',
    })
  }

  const parsed = customerSchema.safeParse(payload)
  if (!parsed.success) {
    throw new ApiClientError({
      code: 'INVALID_RESPONSE',
      status: response.status,
      userMessage: 'We could not load this customer. Please try again.',
    })
  }
  return parsed.data
}

export const getCustomerSales = (
  customerId: string,
): Promise<CustomerSalePage> =>
  request(
    customerUrl(`/api/v1/customers/${customerId}/sales`, { page: 1 }),
    customerSalePageSchema,
  )
