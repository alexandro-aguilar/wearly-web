import { render, screen } from '@testing-library/react'
import { App } from '../../app/app'
describe('App', () => {
  it('renders the Wearly application entry point', () => {
    render(<App />)
    expect(
      screen.getByRole('heading', { name: 'Run your store with confidence' }),
    ).toBeVisible()
    expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute(
      'href',
      '/login',
    )
  })
})
