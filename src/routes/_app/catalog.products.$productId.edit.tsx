import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, createFileRoute } from '@tanstack/react-router'

import { getProduct, updateProduct } from '../../features/catalog/api/products'
import { ProductForm } from '../../features/catalog/components/product-form'

function EditProductPage() {
  const { productId } = Route.useParams()
  const navigate = useNavigate()
  const client = useQueryClient()
  const query = useQuery({
    queryKey: ['catalog', 'product', productId],
    queryFn: () => getProduct(productId),
  })
  const mutation = useMutation({
    mutationFn: (input: {
      name: string
      description?: string
      categoryId?: string
      brandId?: string
    }) => updateProduct(productId, input),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ['catalog'] })
      await navigate({
        to: '/catalog/products/$productId',
        params: { productId },
        search: { page: 1 },
      })
    },
  })
  if (!query.data) return <main className="page">Loading product…</main>
  return (
    <section className="page">
      <h1>Edit product</h1>
      <ProductForm
        initialValues={{
          name: query.data.name,
          description: query.data.description ?? undefined,
        }}
        submitLabel="Save changes"
        onSubmit={async (input) => {
          await mutation.mutateAsync(input)
        }}
      />
    </section>
  )
}
export const Route = createFileRoute('/_app/catalog/products/$productId/edit')({
  component: EditProductPage,
})
