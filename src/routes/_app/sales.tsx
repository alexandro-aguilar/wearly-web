import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { useMemo, useState } from 'react'

import { useSession } from '../../features/auth/use-session'
import {
  getCheckoutQuote,
  getIdempotencyStatus,
  getSellableVariants,
  createCashSale,
  getSale,
} from '../../features/sales/api/sales'
import { PosCart } from '../../features/sales/components/pos-cart'
import { Receipt } from '../../features/sales/components/receipt'
import { useCartStore } from '../../features/sales/cart-store'
import { ApiClientError } from '../../shared/api/api-client'
import { queryKeys } from '../../shared/api/query-keys'

function newIdempotencyKey() {
  return crypto.randomUUID()
}

function SalesPage() {
  const session = useSession()
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [receiptId, setReceiptId] = useState<string>()
  const [unknownOutcomeKey, setUnknownOutcomeKey] = useState<string>()
  const {
    add,
    clear,
    clearIfMatches,
    items,
    manualDiscount,
    remove,
    setManualDiscount,
    setQuantity,
  } = useCartStore()
  const storeId = session.data?.store.id
  const cartInput = useMemo(
    () => items.map(({ variantId, quantity }) => ({ variantId, quantity })),
    [items],
  )
  const variants = useQuery({
    queryKey: queryKeys.sales.variants(storeId ?? '', search),
    queryFn: () => getSellableVariants(search),
    enabled: Boolean(storeId),
  })
  const quote = useQuery({
    queryKey: queryKeys.sales.quote(storeId ?? '', cartInput, manualDiscount),
    queryFn: () => getCheckoutQuote(items, manualDiscount),
    enabled: Boolean(storeId && items.length > 0),
    staleTime: 0,
  })
  const sale = useMutation({
    mutationFn: ({
      quoteId,
      idempotencyKey,
      tenderedAmount,
    }: {
      quoteId: string
      idempotencyKey: string
      tenderedAmount?: string
    }) => createCashSale(quoteId, idempotencyKey, tenderedAmount),
    onSuccess: (completedSale, variables) => {
      clearIfMatches(items)
      queryClient.setQueryData(
        queryKeys.sales.detail(storeId ?? '', completedSale.id),
        completedSale,
      )
      setUnknownOutcomeKey(undefined)
      setReceiptId(completedSale.id)
      void variables
    },
    onError: (error, variables) => {
      if (error instanceof ApiClientError && error.status === 0) {
        setUnknownOutcomeKey(variables.idempotencyKey)
      }
    },
  })
  const outcome = useMutation({
    mutationFn: ({ key }: { key: string; checkoutItems: typeof items }) =>
      getIdempotencyStatus(key),
    onSuccess: (completedSale, { checkoutItems }) => {
      if (completedSale) {
        clearIfMatches(checkoutItems)
        queryClient.setQueryData(
          queryKeys.sales.detail(storeId ?? '', completedSale.id),
          completedSale,
        )
        setUnknownOutcomeKey(undefined)
        setReceiptId(completedSale.id)
      }
    },
  })
  const receipt = useQuery({
    queryKey: queryKeys.sales.detail(storeId ?? '', receiptId ?? ''),
    queryFn: () => getSale(receiptId ?? ''),
    enabled: Boolean(receiptId),
  })

  if (!session.data) return null
  if (receipt.data) return <Receipt sale={receipt.data} />

  const canDiscount =
    session.data.role === 'ADMIN' || session.data.role === 'MANAGER'
  const currency = session.data.store.currency
  return (
    <section className="pos-page" aria-labelledby="sales-title">
      <div className="pos-products">
        <p className="eyebrow">Point of sale</p>
        <h1 id="sales-title">New sale</h1>
        <label className="pos-search">
          Search or scan an item
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Name, SKU, or barcode"
            autoFocus
          />
        </label>
        {variants.isPending && <p aria-busy="true">Loading products…</p>}
        {variants.isError && (
          <p role="alert">We could not load products. Try again.</p>
        )}
        {variants.data && (
          <ul className="pos-product-grid" aria-label="Products">
            {variants.data.items.map((variant) => {
              const sellable =
                variant.active &&
                (variant.stockStatus === 'IN_STOCK' ||
                  variant.stockStatus === 'LOW_STOCK')
              return (
                <li key={variant.id}>
                  <button
                    type="button"
                    disabled={!sellable}
                    onClick={() =>
                      add({
                        variantId: variant.id,
                        productName: variant.productName,
                        sku: variant.sku,
                      })
                    }
                  >
                    <strong>{variant.productName}</strong>
                    <span>{variant.sku}</span>
                    <span>
                      {variant.price} {currency}
                    </span>
                    <span>
                      {sellable
                        ? variant.stockStatus.replace('_', ' ').toLowerCase()
                        : 'Unavailable'}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        )}
        {variants.data?.items.length === 0 && (
          <p role="status">No sellable products match that search.</p>
        )}
      </div>
      <PosCart
        canDiscount={canDiscount}
        items={items}
        manualDiscount={manualDiscount}
        quote={quote.data}
        isPricing={quote.isFetching}
        error={quote.error}
        isCompleting={sale.isPending}
        onClear={() => {
          if (window.confirm('Clear all items from this cart?')) clear()
        }}
        onRemove={remove}
        onSetQuantity={setQuantity}
        onSetDiscount={setManualDiscount}
        onRetryPricing={() => void quote.refetch()}
        onComplete={(tenderedAmount) => {
          if (quote.data)
            sale.mutate({
              quoteId: quote.data.quoteId,
              idempotencyKey: newIdempotencyKey(),
              tenderedAmount,
            })
        }}
      />
      {sale.error && (
        <div className="sale-outcome" role="alert">
          {unknownOutcomeKey ? (
            <>
              <p>
                We could not confirm whether the sale completed. Do not submit
                again.
              </p>
              <button
                type="button"
                disabled={outcome.isPending}
                onClick={() =>
                  outcome.mutate({
                    key: unknownOutcomeKey,
                    checkoutItems: items,
                  })
                }
              >
                Check sale status
              </button>
              {outcome.isSuccess && !outcome.data && (
                <p>
                  The sale is still pending. Check its status again shortly.
                </p>
              )}
            </>
          ) : (
            <p>
              We could not complete this sale. Your cart is still available to
              review and try again.
            </p>
          )}
        </div>
      )}
    </section>
  )
}

export const Route = createFileRoute('/_app/sales')({
  component: SalesPage,
})
