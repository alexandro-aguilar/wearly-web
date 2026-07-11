import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate, createFileRoute } from '@tanstack/react-router'

import { createProduct } from '../../features/catalog/api/products'
import { ProductForm } from '../../features/catalog/components/product-form'

function NewProductPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const mutation = useMutation({
    mutationFn: createProduct,
    onSuccess: async (product) => {
      await queryClient.invalidateQueries({ queryKey: ['catalog', 'products'] })
      await navigate({
        to: '/catalog/products/$productId',
        params: { productId: product.id },
        search: { page: 1 },
      })
    },
  })
  return (
    <section className="page" aria-labelledby="new-product-title">
      <p className="eyebrow">Catalog</p>
      <h1 id="new-product-title">New product</h1>
      <ProductForm
        submitLabel="Save product"
        onSubmit={async (input) => {
          await mutation.mutateAsync(input)
        }}
      />
    </section>
  )
}

export const Route = createFileRoute('/_app/catalog/products/new')({
  component: NewProductPage,
})
