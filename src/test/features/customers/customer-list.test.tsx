import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { CustomerList } from '../../../features/customers/components/customer-list'

describe('CustomerList', () => {
  it('distinguishes a globally empty customer list from a no-match search', () => {
    const { rerender } = render(
      <CustomerList customers={[]} hasSearch={false} />,
    )

    expect(screen.getByText('There are no customers yet.')).toBeVisible()

    rerender(<CustomerList customers={[]} hasSearch />)

    expect(screen.getByText('No customers match that search.')).toBeVisible()
  })

  it('links to a customer detail without exposing optional contact data', () => {
    render(
      <CustomerList
        hasSearch={false}
        customers={[{ id: 'customer_1', name: 'Ada Lovelace' }]}
      />,
    )

    expect(screen.getByRole('link', { name: 'Ada Lovelace' })).toHaveAttribute(
      'href',
      '/customers/customer_1',
    )
    expect(screen.queryByText(/undefined/i)).not.toBeInTheDocument()
  })
})
