import type { CustomerListItem } from '../api/schema'

type CustomerListProps = {
  customers: CustomerListItem[]
  hasSearch: boolean
}

export function CustomerList({ customers, hasSearch }: CustomerListProps) {
  if (customers.length === 0) {
    return (
      <p className="catalog-empty" role="status">
        {hasSearch
          ? 'No customers match that search.'
          : 'There are no customers yet.'}
      </p>
    )
  }

  return (
    <ul className="catalog-list" aria-label="Customers">
      {customers.map((customer) => (
        <li key={customer.id}>
          <a href={`/customers/${customer.id}`}>{customer.name}</a>
        </li>
      ))}
    </ul>
  )
}
