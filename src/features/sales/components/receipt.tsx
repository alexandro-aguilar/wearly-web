import type { Sale } from '../api/schema'

type ReceiptProps = { sale: Sale }

export function Receipt({ sale }: ReceiptProps) {
  return (
    <section className="receipt" aria-labelledby="receipt-title">
      <p className="eyebrow">Sale complete</p>
      <h1 id="receipt-title">Receipt</h1>
      <p>Sale {sale.id}</p>
      <p>
        {sale.store.name} · {new Date(sale.createdAt).toLocaleString()}
      </p>
      <dl className="checkout-totals">
        <div>
          <dt>Subtotal</dt>
          <dd>{sale.subtotal}</dd>
        </div>
        <div>
          <dt>Discounts</dt>
          <dd>{sale.discount}</dd>
        </div>
        <div>
          <dt>Tax</dt>
          <dd>{sale.tax}</dd>
        </div>
        <div>
          <dt>Total</dt>
          <dd>{sale.total}</dd>
        </div>
        {sale.changeAmount && (
          <div>
            <dt>Change</dt>
            <dd>{sale.changeAmount}</dd>
          </div>
        )}
      </dl>
      <p>Paid by {sale.paymentMethod.toLowerCase()}.</p>
    </section>
  )
}
