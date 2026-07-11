import { z } from 'zod'

export const productVariantSchema = z.object({
  id: z.string(),
  sku: z.string(),
  barcode: z.string().nullable().optional(),
  price: z.string(),
  stock: z.number().int().nonnegative(),
  stockStatus: z.enum(['IN_STOCK', 'LOW_STOCK', 'OUT_OF_STOCK', 'UNAVAILABLE']),
})

export const productSchema = z.object({
  id: z.string(),
  etag: z.string().optional(),
  name: z.string(),
  description: z.string().nullable().optional(),
  categoryName: z.string().optional(),
  brandName: z.string().optional(),
  active: z.boolean(),
  imageUrl: z.string().url().nullable().optional(),
  variants: z.array(productVariantSchema).default([]),
})

export const productPageSchema = z.object({
  items: z.array(productSchema),
  page: z.number().int().positive(),
  pageSize: z.number().int().positive(),
  total: z.number().int().nonnegative(),
})

export type Product = z.infer<typeof productSchema>
export type ProductPage = z.infer<typeof productPageSchema>
