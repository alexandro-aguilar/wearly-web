import {
  productPageSchema,
  productSchema,
  type Product,
  type ProductPage,
} from './schema'

export type ProductCriteria = {
  active?: 'true' | 'false'
  categoryId?: string
  lowStock?: 'true'
  page: number
  q?: string
  sort?:
    'name' | '-name' | 'createdAt' | '-createdAt' | 'updatedAt' | '-updatedAt'
}

function productUrl(path: string, criteria?: ProductCriteria) {
  const url = new URL(path, window.location.origin)
  if (criteria) {
    for (const [key, value] of Object.entries(criteria)) {
      if (value !== undefined && value !== '') {
        url.searchParams.set(key, String(value))
      }
    }
  }
  return `${url.pathname}${url.search}`
}

export async function getProducts(
  criteria: ProductCriteria,
): Promise<ProductPage> {
  const response = await fetch(productUrl('/api/v1/products', criteria), {
    credentials: 'include',
  })
  if (!response.ok) throw new Error('Catalog request failed')
  return productPageSchema.parse(await response.json())
}

export async function getProduct(productId: string): Promise<Product | null> {
  const response = await fetch(productUrl(`/api/v1/products/${productId}`), {
    credentials: 'include',
  })
  if (response.status === 404) return null
  if (!response.ok) throw new Error('Product request failed')
  return productSchema.parse(await response.json())
}

export type ProductInput = {
  name: string
  description?: string
  categoryId?: string
  brandId?: string
}
export type VariantInput = {
  sku: string
  barcode?: string
  price: string
  cost: string
  size?: string
  color?: string
}

async function writeProduct(
  path: string,
  method: 'PATCH' | 'POST',
  body: unknown,
): Promise<Product> {
  const response = await fetch(productUrl(path), {
    method,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!response.ok)
    throw new Error(
      response.status === 409
        ? 'A product with that SKU or barcode already exists.'
        : 'We could not save this product.',
    )
  return productSchema.parse(await response.json())
}

export const createProduct = (input: ProductInput) =>
  writeProduct('/api/v1/products', 'POST', input)
export const updateProduct = (productId: string, input: ProductInput) =>
  writeProduct(`/api/v1/products/${productId}`, 'PATCH', input)
export const updateProductStatus = (productId: string, active: boolean) =>
  writeProduct(`/api/v1/products/${productId}`, 'PATCH', { active })
export async function createVariant(
  productId: string,
  input: VariantInput,
): Promise<Product> {
  return writeProduct('/api/v1/variants', 'POST', { productId, ...input })
}
