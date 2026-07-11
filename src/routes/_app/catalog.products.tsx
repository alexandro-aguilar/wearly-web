import { useQuery } from '@tanstack/react-query'
import { Link, createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'

import { getProducts } from '../../features/catalog/api/products'
import { ProductList } from '../../features/catalog/components/product-list'
import { useSession } from '../../features/auth/use-session'

const criteriaSchema = z.object({
  active: z.enum(['true', 'false']).optional(),
  categoryId: z.string().optional(),
  lowStock: z.literal('true').optional(),
  page: z.coerce.number().int().positive().catch(1),
  q: z.string().optional(),
  sort: z
    .enum([
      'name',
      '-name',
      'createdAt',
      '-createdAt',
      'updatedAt',
      '-updatedAt',
    ])
    .optional(),
})

function CatalogPage() {
  const criteria = Route.useSearch()
  const session = useSession()
  const query = useQuery({
    queryKey: ['catalog', 'products', criteria],
    queryFn: () => getProducts(criteria),
  })
  const hasCriteria = Boolean(
    criteria.q ||
    criteria.categoryId ||
    criteria.active ||
    criteria.lowStock ||
    criteria.sort,
  )

  return (
    <section className="page" aria-labelledby="catalog-title">
      <p className="eyebrow">Catalog</p>
      <h1 id="catalog-title">Products</h1>
      {session.data && session.data.role !== 'CASHIER' && (
        <Link
          className="primary-action"
          to="/catalog/products/new"
          search={{ page: 1 }}
        >
          New product
        </Link>
      )}
      <form className="catalog-controls" role="search">
        <label>
          Search products
          <input name="q" defaultValue={criteria.q} type="search" />
        </label>
        <label>
          Sort
          <select name="sort" defaultValue={criteria.sort}>
            <option value="">Default</option>
            <option value="name">Name</option>
            <option value="-name">Name, descending</option>
            <option value="createdAt">Newest</option>
          </select>
        </label>
        <label>
          Availability
          <select name="active" defaultValue={criteria.active}>
            <option value="">All</option>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>
        </label>
        <button type="submit">Apply filters</button>
      </form>
      {query.isPending && <p aria-busy="true">Loading products…</p>}
      {query.isError && (
        <p role="alert">We could not load products. Try again.</p>
      )}
      {query.data && (
        <ProductList products={query.data.items} hasCriteria={hasCriteria} />
      )}
      {query.data && query.data.total > query.data.pageSize && (
        <p>
          Page {query.data.page} of{' '}
          {Math.ceil(query.data.total / query.data.pageSize)}
        </p>
      )}
    </section>
  )
}

export const Route = createFileRoute('/_app/catalog/products')({
  validateSearch: criteriaSchema,
  component: CatalogPage,
})
