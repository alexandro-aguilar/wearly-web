import { z } from 'zod'

const moneySchema = z.string().regex(/^\d+(?:\.\d{1,2})?$/)

export const sellableVariantSchema = z.object({
  id: z.string(),
  productId: z.string(),
  productName: z.string(),
  sku: z.string(),
  barcode: z.string().nullable().optional(),
  price: moneySchema,
  stock: z.number().int().nonnegative(),
  stockStatus: z.enum(['IN_STOCK', 'LOW_STOCK', 'OUT_OF_STOCK', 'UNAVAILABLE']),
  active: z.boolean(),
})

export const variantPageSchema = z.object({
  items: z.array(sellableVariantSchema),
  page: z.number().int().positive(),
  pageSize: z.number().int().positive(),
  total: z.number().int().nonnegative(),
})

export const checkoutQuoteSchema = z.object({
  quoteId: z.string(),
  expiresAt: z.string().datetime(),
  currency: z.string(),
  items: z.array(
    z.object({
      variantId: z.string(),
      productName: z.string(),
      sku: z.string(),
      quantity: z.number().int().positive(),
      unitPrice: moneySchema,
      discount: moneySchema,
      total: moneySchema,
    }),
  ),
  appliedPromotions: z.array(
    z.object({ id: z.string(), name: z.string(), discount: moneySchema }),
  ),
  subtotal: moneySchema,
  discount: moneySchema,
  tax: moneySchema,
  total: moneySchema,
})

const saleItemSchema = checkoutQuoteSchema.shape.items.element
export const saleSchema = z.object({
  id: z.string(),
  createdAt: z.string().datetime(),
  store: z.object({ id: z.string(), name: z.string() }),
  items: z.array(saleItemSchema),
  appliedPromotions: checkoutQuoteSchema.shape.appliedPromotions,
  paymentMethod: z.enum(['CASH', 'CARD', 'TRANSFER']),
  subtotal: moneySchema,
  discount: moneySchema,
  tax: moneySchema,
  total: moneySchema,
  changeAmount: moneySchema.nullable().optional(),
})

export const idempotencyStatusSchema = z.object({
  status: z.enum(['PENDING', 'COMPLETED', 'FAILED']),
  sale: saleSchema.optional(),
})

export type CheckoutQuote = z.infer<typeof checkoutQuoteSchema>
export type Sale = z.infer<typeof saleSchema>
export type SellableVariant = z.infer<typeof sellableVariantSchema>
