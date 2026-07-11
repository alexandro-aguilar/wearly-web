import { QueryClient } from '@tanstack/react-query'

import { ApiClientError } from '../shared/api/api-client'

const transientStatuses = new Set([0, 408, 429, 502, 503, 504])

export function shouldRetryReadRequest(
  failureCount: number,
  error: unknown,
): boolean {
  return (
    failureCount < 1 &&
    error instanceof ApiClientError &&
    transientStatuses.has(error.status)
  )
}

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        retry: shouldRetryReadRequest,
      },
      mutations: {
        retry: false,
      },
    },
  })
}
