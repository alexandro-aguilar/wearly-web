import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { SessionGate } from '../../../features/auth/session-gate'
describe('SessionGate', () => {
  it('does not render protected content while resolving a session', () => {
    render(
      <SessionGate state="loading">
        <p>Protected content</p>
      </SessionGate>,
    )
    expect(screen.getByText('Checking your session…')).toBeVisible()
    expect(screen.queryByText('Protected content')).not.toBeInTheDocument()
  })
  it('shows a safe sign-in path when a session cannot be restored', () => {
    render(
      <SessionGate state="signed-out">
        <p>Protected content</p>
      </SessionGate>,
    )
    expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute(
      'href',
      '/login',
    )
    expect(screen.queryByText('Protected content')).not.toBeInTheDocument()
  })
})
