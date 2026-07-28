import type { FormEvent } from 'react'

import type { ApiClientError } from '../../../shared/api/api-client'
import type { CartItem, ManualDiscount } from '../cart-store'
import type { CheckoutQuote } from '../api/schema'

type PosCartProps = {
  canDiscount: boolean
  error?: Error | null
  isCompleting: boolean
  isPricing: boolean
  items: CartItem[]
  manualDiscount?: ManualDiscount
  onClear: () => void
  onComplete: (tenderedAmount?: string) => void
  onRemove: (variantId: string) => void
  onRetryPricing: () => void
  onSetDiscount: (discount?: ManualDiscount) => void
  onSetQuantity: (variantId: string, quantity: number) => void
  quote?: CheckoutQuote
}

function messageFor(error: Error) {
  const code = (error as ApiClientError).code
  if (code === 'STALE_PRICING')
    return 'The price changed. Review the updated cart before payment.'
  if (code === 'INSUFFICIENT_STOCK')
    return 'One or more items are no longer available. Update the cart and try again.'
  if (code === 'FORBIDDEN')
    return 'You do not have permission to apply that discount.'
  return 'We could not price this cart. Your items are still here; try again.'
}

function formString(data: FormData, key: string) {
  const value = data.get(key)
  return typeof value === 'string' ? value : ''
}

export function PosCart({
  canDiscount,
  error,
  isCompleting,
  isPricing,
  items,
  manualDiscount,
  onClear,
  onComplete,
  onRemove,
  onRetryPricing,
  onSetDiscount,
  onSetQuantity,
  quote,
}: PosCartProps) {
  function submitDiscount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const amount = formString(data, 'discountAmount')
    const reason = formString(data, 'discountReason')
    if (amount && reason) onSetDiscount({ amount, reason })
  }

  return (
    <aside className="pos-cart" aria-labelledby="cart-title">
      <div className="pos-cart-heading">
        <h2 id="cart-title">Cart ({items.length})</h2>
        {items.length > 0 && (
          <button type="button" className="secondary-action" onClick={onClear}>
            Clear cart
          </button>
        )}
      </div>
      {items.length === 0 ? (
        <p role="status">Add an item to begin a sale.</p>
      ) : (
        <>
          <ul className="cart-items" aria-label="Cart items">
            {items.map((item) => (
              <li key={item.variantId}>
                <div>
                  <strong>{item.productName}</strong>
                  <span>{item.sku}</span>
                </div>
                <label>
                  Quantity
                  <input
                    aria-label={`Quantity for ${item.productName}`}
                    type="number"
                    min="1"
                    step="1"
                    value={item.quantity}
                    onChange={(event) =>
                      onSetQuantity(item.variantId, Number(event.target.value))
                    }
                  />
                </label>
                <button
                  type="button"
                  className="secondary-action"
                  onClick={() => onRemove(item.variantId)}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
          {canDiscount && (
            <details className="manual-discount" open={Boolean(manualDiscount)}>
              <summary>Manager discount</summary>
              <form onSubmit={submitDiscount}>
                <label>
                  Discount amount
                  <input
                    name="discountAmount"
                    inputMode="decimal"
                    required
                    defaultValue={manualDiscount?.amount}
                  />
                </label>
                <label>
                  Reason
                  <input
                    name="discountReason"
                    required
                    defaultValue={manualDiscount?.reason}
                  />
                </label>
                <button type="submit">Apply discount</button>
                {manualDiscount && (
                  <button
                    type="button"
                    className="secondary-action"
                    onClick={() => onSetDiscount()}
                  >
                    Remove discount
                  </button>
                )}
              </form>
            </details>
          )}
          {isPricing && (
            <p aria-busy="true" role="status">
              Updating prices…
            </p>
          )}
          {error && (
            <div role="alert">
              <p>{messageFor(error)}</p>
              <button type="button" onClick={onRetryPricing}>
                Retry pricing
              </button>
            </div>
          )}
          {quote && !isPricing && !error && (
            <>
              {quote.appliedPromotions.length > 0 && (
                <ul className="promotion-list" aria-label="Applied promotions">
                  {quote.appliedPromotions.map((promotion) => (
                    <li key={promotion.id}>
                      {promotion.name}: {promotion.discount}
                    </li>
                  ))}
                </ul>
              )}
              <dl className="checkout-totals">
                <div>
                  <dt>Subtotal</dt>
                  <dd>
                    {quote.subtotal} {quote.currency}
                  </dd>
                </div>
                <div>
                  <dt>Savings</dt>
                  <dd>
                    {quote.discount} {quote.currency}
                  </dd>
                </div>
                <div>
                  <dt>Tax</dt>
                  <dd>
                    {quote.tax} {quote.currency}
                  </dd>
                </div>
                <div>
                  <dt>Total</dt>
                  <dd>
                    {quote.total} {quote.currency}
                  </dd>
                </div>
              </dl>
              <form
                className="cash-payment"
                onSubmit={(event) => {
                  event.preventDefault()
                  onComplete(
                    formString(
                      new FormData(event.currentTarget),
                      'tenderedAmount',
                    ) || undefined,
                  )
                }}
              >
                <h3>Cash payment</h3>
                <label>
                  Tendered amount (optional)
                  <input name="tenderedAmount" inputMode="decimal" />
                </label>
                <button
                  className="primary-action"
                  type="submit"
                  disabled={isCompleting}
                >
                  {' '}
                  {isCompleting
                    ? 'Completing sale…'
                    : `Complete cash sale for ${quote.total} ${quote.currency}`}
                </button>
              </form>
              <p className="payment-note">
                Card and transfer payments will be available once their secure
                payment details are confirmed.
              </p>
            </>
          )}
        </>
      )}
    </aside>
  )
}
