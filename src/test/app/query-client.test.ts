import { describe, expect, it } from 'vitest'
import { ApiClientError } from '../../shared/api/api-client'
import { shouldRetryReadRequest } from '../../app/query-client'
describe('shouldRetryReadRequest', () => {
  it('retries only the first transient API failure', () => {
    expect(
      shouldRetryReadRequest(
        0,
        new ApiClientError({
          code: 'SERVICE_UNAVAILABLE',
          status: 503,
          userMessage: 'Try again.',
        }),
      ),
    ).toBe(true)
  })
  it('does not retry validation, authorization, or repeated failures', () => {
    expect(
      shouldRetryReadRequest(
        0,
        new ApiClientError({
          code: 'VALIDATION_ERROR',
          status: 400,
          userMessage: 'Try again.',
        }),
      ),
    ).toBe(false)
    expect(
      shouldRetryReadRequest(
        1,
        new ApiClientError({
          code: 'SERVICE_UNAVAILABLE',
          status: 503,
          userMessage: 'Try again.',
        }),
      ),
    ).toBe(false)
  })
})
