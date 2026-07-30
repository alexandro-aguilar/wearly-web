import { ApiClientError } from '../../../shared/api/api-client'
import {
  bestSellersSchema,
  lowStockSchema,
  salesOverviewSchema,
  type ReportMeta,
  type SalesOverview,
} from './schema'

export type ReportPeriod = {
  from: string
  timeZone: string
  to: string
}

export type BestSellersReport = {
  items: Awaited<ReturnType<typeof parseBestSellers>>['items']
  meta: ReportMeta & { period: { from: string; to: string } }
}

export type LowStockReport = {
  items: Awaited<ReturnType<typeof parseLowStock>>['items']
  meta: ReportMeta
}

function reportUrl(path: string, parameters?: Record<string, string>) {
  const url = new URL(path, window.location.origin)
  Object.entries(parameters ?? {}).forEach(([key, value]) => {
    url.searchParams.set(key, value)
  })
  return `${url.pathname}${url.search}`
}

async function request<T>(
  path: string,
  parse: (value: unknown) => T,
): Promise<T> {
  let response: Response
  try {
    response = await fetch(path, { credentials: 'include' })
  } catch {
    throw new ApiClientError({
      code: 'NETWORK_ERROR',
      status: 0,
      userMessage: 'We could not load this report. Please try again.',
    })
  }
  const payload: unknown = await response.json().catch(() => undefined)
  if (!response.ok) {
    throw new ApiClientError({
      code: 'UNEXPECTED_RESPONSE',
      status: response.status,
      userMessage: 'We could not load this report. Please try again.',
    })
  }
  try {
    return parse(payload)
  } catch {
    throw new ApiClientError({
      code: 'INVALID_RESPONSE',
      status: response.status,
      userMessage: 'We could not load this report. Please try again.',
    })
  }
}

function parseSalesOverview(payload: unknown): SalesOverview {
  return salesOverviewSchema.parse(payload).body
}

function parseBestSellers(payload: unknown) {
  return bestSellersSchema.parse(payload).body
}

function parseLowStock(payload: unknown) {
  return lowStockSchema.parse(payload).body
}

export const getSalesOverview = (period: ReportPeriod) =>
  request(
    reportUrl('/api/v1/reports/sales-overview', period),
    parseSalesOverview,
  )

export const getBestSellers = (period: ReportPeriod) =>
  request(
    reportUrl('/api/v1/reports/best-sellers', { ...period, limit: '10' }),
    parseBestSellers,
  )

export const getLowStock = (): Promise<LowStockReport> =>
  request(reportUrl('/api/v1/reports/low-stock'), parseLowStock)
