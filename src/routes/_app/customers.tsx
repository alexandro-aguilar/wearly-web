import { useQuery } from '@tanstack/react-query'
import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { z } from 'zod'

import { getCustomers } from '../../features/customers/api/customers'
import { CustomerList } from '../../features/customers/components/customer-list'
import { useSession } from '../../features/auth/use-session'
import { queryKeys } from '../../shared/api/query-keys'

const criteriaSchema = z.object({
  page: z.coerce.number().int().positive().catch(1),
  q: z.string().trim().max(100).optional(),
})

function CustomersPage() {
  const criteria = Route.useSearch()
  const navigate = useNavigate()
  const session = useSession()
  const customers = useQuery({
    queryKey: queryKeys.customers.list(session.data?.store.id ?? '', criteria),
    queryFn: () => getCustomers(criteria),
    enabled: Boolean(session.data),
  })
  const hasSearch = Boolean(criteria.q)

  return (
    <section className="page" aria-labelledby="customers-title">
      <p className="eyebrow">Customers</p>
      <h1 id="customers-title">Customers</h1>
      <form
        className="catalog-controls"
        role="search"
        onSubmit={(event) => {
          event.preventDefault()
          const query = new FormData(event.currentTarget).get('q')
          void navigate({
            to: '/customers',
            search: {
              page: 1,
              q:
                typeof query === 'string' && query.trim()
                  ? query.trim()
                  : undefined,
            },
          })
        }}
      >
        <label>
          Search customers
          <input
            defaultValue={criteria.q}
            name="q"
            placeholder="Search by name, phone, or email"
            type="search"
          />
        </label>
        <button type="submit">Search</button>
        {hasSearch && (
          <Link
            className="secondary-action"
            to="/customers"
            search={{ page: 1 }}
          >
            Clear search
          </Link>
        )}
      </form>
      {customers.isPending && <p aria-busy="true">Loading customers…</p>}
      {customers.isError && (
        <div role="alert">
          <p>We could not load customers. Try again.</p>
          <button type="button" onClick={() => void customers.refetch()}>
            Retry
          </button>
        </div>
      )}
      {customers.data && (
        <CustomerList customers={customers.data.items} hasSearch={hasSearch} />
      )}
      {customers.data && customers.data.total > customers.data.pageSize && (
        <nav aria-label="Customer pages">
          <p>
            Page {customers.data.page} of{' '}
            {Math.ceil(customers.data.total / customers.data.pageSize)}
          </p>
          {customers.data.page > 1 && (
            <Link
              className="secondary-action"
              to="/customers"
              search={{ ...criteria, page: customers.data.page - 1 }}
            >
              Previous page
            </Link>
          )}
          {customers.data.page * customers.data.pageSize <
            customers.data.total && (
            <Link
              className="secondary-action"
              to="/customers"
              search={{ ...criteria, page: customers.data.page + 1 }}
            >
              Next page
            </Link>
          )}
        </nav>
      )}
    </section>
  )
}

export const Route = createFileRoute('/_app/customers')({
  validateSearch: criteriaSchema,
  component: CustomersPage,
})
