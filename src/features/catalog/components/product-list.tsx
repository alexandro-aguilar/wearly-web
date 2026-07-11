import type { Product } from '../api/schema'

type ProductListProps = {
  hasCriteria: boolean
  products: Product[]
}

export function ProductList({ hasCriteria, products }: ProductListProps) {
  if (products.length === 0) {
    return (
      <p className="catalog-empty" role="status">
        {hasCriteria
          ? 'No products match these filters.'
          : 'Your catalog is empty.'}
      </p>
    )
  }

  return (
    <ul className="catalog-list" aria-label="Products">
      {products.map((product) => (
        <li key={product.id}>
          <a href={`/catalog/products/${product.id}`}>{product.name}</a>
          <span>{product.categoryName ?? 'Uncategorized'}</span>
          <span>{product.active ? 'Active' : 'Inactive'}</span>
          <span>{product.variants.length} variants</span>
        </li>
      ))}
    </ul>
  )
}
