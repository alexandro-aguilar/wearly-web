import { useQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'

import {
  getBestSellers,
  getLowStock,
  getSalesOverview,
} from '../../features/reports/api/reports'
import {
  ReportFailure,
  ReportPanel,
} from '../../features/reports/components/report-panel'
import {
  BestSellersTable,
  LowStockTable,
  SalesOverviewTable,
} from '../../features/reports/components/report-tables'
import { localDate } from '../../features/reports/local-date'
import { useSession } from '../../features/auth/use-session'
import { queryKeys } from '../../shared/api/query-keys'

function ReportsPage() {
  const session = useSession()
  const store = session.data?.store
  const today = store ? localDate(store.timeZone) : ''
  const [from, setFrom] = useState(today)
  const [to, setTo] = useState(today)
  const [submittedPeriod, setSubmittedPeriod] = useState({
    from: today,
    to: today,
  })
  const period = { ...submittedPeriod, timeZone: store?.timeZone ?? '' }
  const enabled = Boolean(store && period.from && period.to)
  const sales = useQuery({
    enabled,
    queryFn: () => getSalesOverview(period),
    queryKey: queryKeys.reports.salesOverview(store?.id ?? '', period),
  })
  const bestSellers = useQuery({
    enabled,
    queryFn: () => getBestSellers(period),
    queryKey: queryKeys.reports.bestSellers(store?.id ?? '', period),
  })
  const lowStock = useQuery({
    enabled: Boolean(store),
    queryFn: getLowStock,
    queryKey: queryKeys.reports.lowStock(store?.id ?? ''),
  })

  return (
    <section className="page" aria-labelledby="reports-title">
      <p className="eyebrow">Reports</p>
      <h1 id="reports-title">Store reports</h1>
      <form
        className="catalog-controls"
        onSubmit={(event) => {
          event.preventDefault()
          setSubmittedPeriod({ from, to })
        }}
      >
        <label>
          From
          <input
            required
            type="date"
            value={from}
            onChange={(event) => setFrom(event.target.value)}
          />
        </label>
        <label>
          To
          <input
            required
            type="date"
            value={to}
            onChange={(event) => setTo(event.target.value)}
          />
        </label>
        <button className="primary-action" type="submit">
          Run reports
        </button>
      </form>
      <div className="report-grid">
        <ReportPanel title="Sales">
          {sales.isPending && <p aria-busy="true">Loading sales report…</p>}
          {sales.isError && (
            <ReportFailure
              title="sales report"
              onRetry={() => void sales.refetch()}
            />
          )}
          {sales.data && <SalesOverviewTable report={sales.data} />}
        </ReportPanel>
        <ReportPanel title="Products">
          {bestSellers.isPending && (
            <p aria-busy="true">Loading product report…</p>
          )}
          {bestSellers.isError && (
            <ReportFailure
              title="product report"
              onRetry={() => void bestSellers.refetch()}
            />
          )}
          {bestSellers.data && <BestSellersTable {...bestSellers.data} />}
          <p>
            Worst-seller reporting is unavailable until its backend metric
            contract is published.
          </p>
        </ReportPanel>
        <ReportPanel title="Inventory">
          {lowStock.isPending && (
            <p aria-busy="true">Loading inventory report…</p>
          )}
          {lowStock.isError && (
            <ReportFailure
              title="inventory report"
              onRetry={() => void lowStock.refetch()}
            />
          )}
          {lowStock.data && <LowStockTable {...lowStock.data} />}
          <p>
            Inventory valuation is unavailable until its backend metric contract
            is published.
          </p>
        </ReportPanel>
        <ReportPanel title="Promotions">
          <p role="status">
            Most-used promotions and promotion revenue are unavailable until
            their backend metric contract is published.
          </p>
        </ReportPanel>
      </div>
    </section>
  )
}

export const Route = createFileRoute('/_app/reports')({
  component: ReportsPage,
})
