import { describe, expect, it } from 'vitest'
import { readEnvironment } from '../../../shared/config/environment'
describe('readEnvironment', () => {
  it('accepts a valid API base URL without a trailing slash', () => {
    expect(
      readEnvironment({ VITE_API_BASE_URL: 'https://api.example.test/' }),
    ).toEqual({ VITE_API_BASE_URL: 'https://api.example.test' })
  })
  it('rejects a missing or invalid API base URL', () => {
    expect(() => readEnvironment({})).toThrow('VITE_API_BASE_URL')
    expect(() => readEnvironment({ VITE_API_BASE_URL: 'not a URL' })).toThrow(
      'VITE_API_BASE_URL',
    )
  })
})
