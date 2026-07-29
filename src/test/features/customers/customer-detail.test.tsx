import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { CustomerDetail } from '../../../features/customers/components/customer-detail'

describe('CustomerDetail', () => {
  it('renders neutral values for missing optional customer data and links history to sale detail', () => {
    render(
      <CustomerDetail
        currency="MXN"
        customer={{
          id: 'customer_1',
          name: 'Ada Lovelace',
          totalPurchases: '0.00',
        }}
        sales={[
          {
            id: 'sale_1',
            createdAt: '2026-07-29T12:00:00.000Z',
            total: '125.00',
          },
        ]}
      />,
    )

    expect(screen.getAllByText('Not provided')).toHaveLength(3)
    expect(screen.getByText('0.00 MXN')).toBeVisible()
    expect(screen.getByRole('link', { name: /sale sale_1/i })).toHaveAttribute(
      'href',
      '/sales/sale_1',
    )
  })
})
