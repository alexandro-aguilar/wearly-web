import { useQuery } from '@tanstack/react-query'

import { queryKeys } from '../../shared/api/query-keys'
import { sessionSchema, type Session } from './session'

async function loadSession(): Promise<Session | null> {
  const response = await fetch('/api/v1/session', { credentials: 'include' })

  if (response.status === 401) {
    return null
  }
  if (!response.ok) {
    throw new Error('Session request failed')
  }

  return sessionSchema.parse(await response.json())
}

export function useSession() {
  return useQuery({
    queryKey: queryKeys.session.current(),
    queryFn: loadSession,
  })
}
