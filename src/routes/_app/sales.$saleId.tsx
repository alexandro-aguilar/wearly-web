import { useQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'

import { useSession } from '../../features/auth/use-session'
import { getSale } from '../../features/sales/api/sales'
import { Receipt } from '../../features/sales/components/receipt'
import { queryKeys } from '../../shared/api/query-keys'

function SaleDetailPage() {
  const { saleId } = Route.useParams()
  const session = useSession()
  const sale = useQuery({
    queryKey: queryKeys.sales.detail(session.data?.store.id ?? '', saleId),
    queryFn: () => getSale(saleId),
    enabled: Boolean(session.data),
  })

  if (sale.isPending) return <p aria-busy="true">Loading sale…</p>
  if (sale.isError) return <p role="alert">We could not load this sale.</p>
  return sale.data ? <Receipt sale={sale.data} /> : null
}

export const Route = createFileRoute('/_app/sales/$saleId')({
  component: SaleDetailPage,
})
