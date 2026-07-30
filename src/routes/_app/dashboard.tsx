import { useQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'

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

function DashboardPage() {
  const session = useSession()
  const store = session.data?.store
  const today = store ? localDate(store.timeZone) : ''
  const period = { from: today, timeZone: store?.timeZone ?? '', to: today }
  const enabled = Boolean(store)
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
    enabled,
    queryFn: getLowStock,
    queryKey: queryKeys.reports.lowStock(store?.id ?? ''),
  })

  return (
    <section className="page" aria-labelledby="dashboard-title">
      <p className="eyebrow">Dashboard</p>
      <h1 id="dashboard-title">Store overview</h1>
      <div className="report-grid">
        <ReportPanel title="Sales today">
          {sales.isPending && <p aria-busy="true">Loading sales…</p>}
          {sales.isError && (
            <ReportFailure title="sales" onRetry={() => void sales.refetch()} />
          )}
          {sales.data && <SalesOverviewTable report={sales.data} />}
        </ReportPanel>
        <ReportPanel title="Best sellers today">
          {bestSellers.isPending && (
            <p aria-busy="true">Loading best sellers…</p>
          )}
          {bestSellers.isError && (
            <ReportFailure
              title="best sellers"
              onRetry={() => void bestSellers.refetch()}
            />
          )}
          {bestSellers.data && <BestSellersTable {...bestSellers.data} />}
        </ReportPanel>
        <ReportPanel title="Low stock">
          {lowStock.isPending && <p aria-busy="true">Loading low stock…</p>}
          {lowStock.isError && (
            <ReportFailure
              title="low stock"
              onRetry={() => void lowStock.refetch()}
            />
          )}
          {lowStock.data && <LowStockTable {...lowStock.data} />}
        </ReportPanel>
        <ReportPanel title="Promotion performance">
          <p role="status">
            Promotion reporting is unavailable until its backend metric contract
            is published.
          </p>
        </ReportPanel>
      </div>
    </section>
  )
}

export const Route = createFileRoute('/_app/dashboard')({
  component: DashboardPage,
})
