import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, createFileRoute } from '@tanstack/react-router'

import {
  createVariant,
  getProduct,
  updateProductStatus,
} from '../../features/catalog/api/products'
import { useSession } from '../../features/auth/use-session'

function ProductDetailPage() {
  const { productId } = Route.useParams()
  const session = useSession()
  const queryClient = useQueryClient()
  const query = useQuery({
    queryKey: ['catalog', 'product', productId],
    queryFn: () => getProduct(productId),
  })

  if (query.isPending)
    return (
      <main className="page" aria-busy="true">
        Loading product…
      </main>
    )
  if (query.isError)
    return (
      <main className="page" role="alert">
        We could not load this product.
      </main>
    )
  if (!query.data)
    return (
      <main className="page">
        <h1>Product not found</h1>
      </main>
    )

  return (
    <section className="page" aria-labelledby="product-title">
      <p className="eyebrow">
        {query.data.active ? 'Active product' : 'Inactive product'}
      </p>
      <h1 id="product-title">{query.data.name}</h1>
      {session.data && session.data.role !== 'CASHIER' && (
        <div className="catalog-actions">
          <Link
            className="secondary-action"
            to="/catalog/products/$productId/edit"
            params={{ productId }}
            search={{ page: 1 }}
          >
            Edit product
          </Link>
          <button
            type="button"
            onClick={() => {
              if (
                window.confirm(
                  `Mark ${query.data?.name} as ${query.data?.active ? 'inactive' : 'active'}?`,
                )
              )
                void updateProductStatus(productId, !query.data?.active).then(
                  () =>
                    queryClient.invalidateQueries({ queryKey: ['catalog'] }),
                )
            }}
          >
            {' '}
            {query.data.active ? 'Deactivate' : 'Activate'}{' '}
          </button>
        </div>
      )}
      {query.data.description && <p>{query.data.description}</p>}
      <p>
        {query.data.categoryName ?? 'Uncategorized'} ·{' '}
        {query.data.brandName ?? 'No brand'}
      </p>
      <h2>Variants</h2>
      <ul>
        {query.data.variants.map((variant) => (
          <li key={variant.id}>
            {variant.sku} — {variant.stockStatus}
          </li>
        ))}
      </ul>
      {session.data && session.data.role !== 'CASHIER' && (
        <VariantForm
          productId={productId}
          onSaved={() =>
            void queryClient.invalidateQueries({ queryKey: ['catalog'] })
          }
        />
      )}
    </section>
  )
}

function VariantForm({
  productId,
  onSaved,
}: {
  productId: string
  onSaved: () => void
}) {
  const value = (form: FormData, name: string) => {
    const entry = form.get(name)
    return typeof entry === 'string' ? entry : ''
  }
  const mutation = useMutation({
    mutationFn: (form: FormData) =>
      createVariant(productId, {
        sku: value(form, 'sku'),
        price: value(form, 'price'),
        cost: value(form, 'cost'),
        barcode: value(form, 'barcode') || undefined,
      }),
    onSuccess: onSaved,
  })
  return (
    <form
      className="catalog-form"
      onSubmit={(event) => {
        event.preventDefault()
        void mutation.mutateAsync(new FormData(event.currentTarget))
      }}
    >
      <h2>Add variant</h2>
      <label>
        SKU
        <input name="sku" required />
      </label>
      <label>
        Barcode
        <input name="barcode" />
      </label>
      <label>
        Price
        <input name="price" inputMode="decimal" required />
      </label>
      <label>
        Cost
        <input name="cost" inputMode="decimal" required />
      </label>
      {mutation.isError && <p role="alert">{mutation.error.message}</p>}
      <button type="submit" disabled={mutation.isPending}>
        Add variant
      </button>
    </form>
  )
}

export const Route = createFileRoute('/_app/catalog/products/$productId')({
  component: ProductDetailPage,
})
