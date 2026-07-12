import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'

import { useSession } from '../../features/auth/use-session'

const itemSchema = z.object({
  id: z.string(),
  variantId: z.string(),
  sku: z.string(),
  stock: z.number(),
  minimumStock: z.number(),
  stockStatus: z.string(),
})
const movementSchema = z.object({
  id: z.string(),
  type: z.string(),
  quantity: z.number(),
  previousStock: z.number(),
  newStock: z.number(),
  createdAt: z.string(),
})
const adjustmentResponseSchema = z.object({
  id: z.string(),
  previousStock: z.number(),
  newStock: z.number(),
})

async function inventory() {
  const response = await fetch('/api/v1/inventory', { credentials: 'include' })
  if (!response.ok) throw new Error('Inventory request failed')
  return z.object({ items: z.array(itemSchema) }).parse(await response.json())
}
async function movements() {
  const response = await fetch('/api/v1/inventory/movements', {
    credentials: 'include',
  })
  if (!response.ok) throw new Error('Movement request failed')
  return z
    .object({ items: z.array(movementSchema) })
    .parse(await response.json())
}

function InventoryPage() {
  const session = useSession()
  const client = useQueryClient()
  const overview = useQuery({
    queryKey: ['inventory', 'overview'],
    queryFn: inventory,
  })
  const history = useQuery({
    queryKey: ['inventory', 'movements'],
    queryFn: movements,
  })
  const adjust = useMutation({
    mutationFn: async (form: FormData) => {
      const response = await fetch('/api/v1/inventory/adjustments', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          variantId: form.get('variantId'),
          quantity: Number(form.get('quantity')),
          reason: form.get('reason'),
          idempotencyKey: crypto.randomUUID(),
        }),
      })
      if (!response.ok)
        throw new Error(
          'We could not adjust inventory. Review the latest stock and try again.',
        )
      const payload: unknown = await response.json()
      return adjustmentResponseSchema.parse(payload)
    },
    onSuccess: () => void client.invalidateQueries({ queryKey: ['inventory'] }),
  })
  return (
    <section className="page" aria-labelledby="inventory-title">
      <p className="eyebrow">Inventory</p>
      <h1 id="inventory-title">Stock</h1>
      {overview.isPending && <p aria-busy="true">Loading inventory…</p>}
      {overview.isError && (
        <p role="alert">We could not load inventory. Try again.</p>
      )}
      <ul>
        {overview.data?.items.map((item) => (
          <li key={item.id}>
            {item.sku}: {item.stock} in stock, minimum {item.minimumStock} —{' '}
            {item.stockStatus}
          </li>
        ))}
      </ul>
      {session.data && session.data.role !== 'CASHIER' && (
        <form
          className="catalog-form"
          onSubmit={(event) => {
            event.preventDefault()
            void adjust.mutateAsync(new FormData(event.currentTarget))
          }}
        >
          <h2>Manual adjustment</h2>
          <label>
            Variant ID
            <input name="variantId" required />
          </label>
          <label>
            Adjustment
            <input name="quantity" inputMode="numeric" required />
          </label>
          <label>
            Reason
            <input name="reason" required />
          </label>
          {adjust.isError && <p role="alert">{adjust.error.message}</p>}
          <button type="submit" disabled={adjust.isPending}>
            Confirm adjustment
          </button>
        </form>
      )}
      <h2>Movement history</h2>
      <ul>
        {history.data?.items.map((movement) => (
          <li key={movement.id}>
            {movement.type}: {movement.quantity} · {movement.previousStock} →{' '}
            {movement.newStock}
          </li>
        ))}
      </ul>
    </section>
  )
}

export const Route = createFileRoute('/_app/inventory')({
  component: InventoryPage,
})
