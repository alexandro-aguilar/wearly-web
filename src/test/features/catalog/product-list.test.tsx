import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ProductList } from '../../../features/catalog/components/product-list'
describe('ProductList', () => {
  it('distinguishes an empty catalog from a filtered no-results state', () => {
    const { rerender } = render(
      <ProductList products={[]} hasCriteria={false} />,
    )
    expect(screen.getByText('Your catalog is empty.')).toBeVisible()
    rerender(<ProductList products={[]} hasCriteria />)
    expect(screen.getByText('No products match these filters.')).toBeVisible()
  })
  it('exposes a product detail link and text status', () => {
    render(
      <ProductList
        hasCriteria={false}
        products={[
          {
            id: 'product_1',
            name: 'Linen shirt',
            active: true,
            categoryName: 'Shirts',
            variants: [],
          },
        ]}
      />,
    )
    expect(screen.getByRole('link', { name: 'Linen shirt' })).toHaveAttribute(
      'href',
      '/catalog/products/product_1',
    )
    expect(screen.getByText('Active')).toBeVisible()
  })
})
