import type { ReactNode } from 'react'

type SessionGateProps = {
  children: ReactNode
  onRetry?: () => void
  state: 'authenticated' | 'error' | 'loading' | 'signed-out'
}

export function SessionGate({ children, onRetry, state }: SessionGateProps) {
  if (state === 'authenticated') {
    return children
  }

  if (state === 'loading') {
    return (
      <main className="session-state" aria-busy="true" aria-live="polite">
        Checking your session…
      </main>
    )
  }

  if (state === 'error') {
    return (
      <main className="session-state" aria-live="polite">
        <p>We could not check your session.</p>
        <button type="button" onClick={onRetry}>
          Try again
        </button>
      </main>
    )
  }

  return (
    <main className="session-state">
      <p>Your session has ended.</p>
      <a className="primary-action" href="/login">
        Sign in
      </a>
    </main>
  )
}
