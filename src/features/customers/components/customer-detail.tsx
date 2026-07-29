import type { Customer, CustomerSale } from '../api/schema'

type CustomerDetailProps = {
  currency: string
  customer: Customer
  sales: CustomerSale[]
}

function optionalValue(value: string | null | undefined) {
  return value || 'Not provided'
}

export function CustomerDetail({
  currency,
  customer,
  sales,
}: CustomerDetailProps) {
  return (
    <section className="page" aria-labelledby="customer-title">
      <p className="eyebrow">Customer</p>
      <h1 id="customer-title">{customer.name}</h1>
      <dl>
        <div>
          <dt>Phone</dt>
          <dd>{optionalValue(customer.phone)}</dd>
        </div>
        <div>
          <dt>Email</dt>
          <dd>{optionalValue(customer.email)}</dd>
        </div>
        <div>
          <dt>Birthday</dt>
          <dd>{optionalValue(customer.birthday)}</dd>
        </div>
        <div>
          <dt>Total purchases</dt>
          <dd>
            {customer.totalPurchases} {currency}
          </dd>
        </div>
      </dl>
      <h2>Purchase history</h2>
      {sales.length === 0 ? (
        <p role="status">This customer has no purchases yet.</p>
      ) : (
        <ul aria-label="Purchase history">
          {sales.map((sale) => (
            <li key={sale.id}>
              <a href={`/sales/${sale.id}`}>
                Sale {sale.id} — {new Date(sale.createdAt).toLocaleDateString()}{' '}
                — {sale.total} {currency}
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
