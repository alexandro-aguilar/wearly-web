import { useQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'

import {
  getCustomer,
  getCustomerSales,
} from '../../features/customers/api/customers'
import { CustomerDetail } from '../../features/customers/components/customer-detail'
import { useSession } from '../../features/auth/use-session'
import { queryKeys } from '../../shared/api/query-keys'

function CustomerDetailPage() {
  const { customerId } = Route.useParams()
  const session = useSession()
  const customer = useQuery({
    queryKey: queryKeys.customers.detail(
      session.data?.store.id ?? '',
      customerId,
    ),
    queryFn: () => getCustomer(customerId),
    enabled: Boolean(session.data),
  })
  const sales = useQuery({
    queryKey: queryKeys.customers.sales(
      session.data?.store.id ?? '',
      customerId,
    ),
    queryFn: () => getCustomerSales(customerId),
    enabled: Boolean(session.data && customer.data),
  })

  if (customer.isPending) return <p aria-busy="true">Loading customer…</p>
  if (customer.isError)
    return (
      <div role="alert">
        <p>We could not load this customer. Try again.</p>
        <button type="button" onClick={() => void customer.refetch()}>
          Retry
        </button>
      </div>
    )
  if (!customer.data)
    return (
      <section className="page">
        <h1>Customer not found</h1>
      </section>
    )
  if (sales.isPending) return <p aria-busy="true">Loading purchase history…</p>
  if (sales.isError)
    return (
      <div role="alert">
        <p>We could not load purchase history. Try again.</p>
        <button type="button" onClick={() => void sales.refetch()}>
          Retry
        </button>
      </div>
    )

  return (
    <CustomerDetail
      currency={session.data?.store.currency ?? ''}
      customer={customer.data}
      sales={sales.data?.items ?? []}
    />
  )
}

export const Route = createFileRoute('/_app/customers/$customerId')({
  component: CustomerDetailPage,
})
