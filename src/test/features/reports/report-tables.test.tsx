import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { ReportFailure } from '../../../features/reports/components/report-panel'
import {
  BestSellersTable,
  LowStockTable,
  SalesOverviewTable,
} from '../../../features/reports/components/report-tables'

const meta = {
  currency: 'USD',
  period: { from: '2026-07-01', to: '2026-07-07' },
  storeId: 'store_1',
  timeZone: 'America/Merida',
}

describe('report tables', () => {
  it('renders zero sales as valid report data with a readable series table', () => {
    render(
      <SalesOverviewTable
        report={{
          meta,
          series: [
            {
              date: '2026-07-01',
              discount: 0,
              itemQuantity: 0,
              saleCount: 0,
              subtotal: 0,
              tax: 0,
              total: 0,
            },
          ],
          totals: {
            discount: 0,
            itemQuantity: 0,
            saleCount: 0,
            subtotal: 0,
            tax: 0,
            total: 0,
          },
        }}
      />,
    )

    expect(screen.getByText(/0\s+sales/)).toBeVisible()
    expect(screen.getByRole('table', { name: 'Daily sales' })).toBeVisible()
    expect(screen.getByText('$0.00')).toBeVisible()
  })

  it('distinguishes valid empty product and inventory reports from failures', () => {
    render(
      <>
        <BestSellersTable meta={meta} items={[]} />
        <LowStockTable meta={meta} items={[]} />
      </>,
    )

    expect(
      screen.getByText('No products were sold in this period.'),
    ).toBeVisible()
    expect(
      screen.getByText('No active variants are low in stock.'),
    ).toBeVisible()
  })

  it('offers local recovery without replacing other report content', async () => {
    const user = userEvent.setup()
    const retry = vi.fn()
    render(<ReportFailure title="inventory report" onRetry={retry} />)

    expect(
      screen.getByText('We could not load inventory report. Try again.'),
    ).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Retry' }))
    expect(retry).toHaveBeenCalledOnce()
  })
})
