import { z } from 'zod'

const amountSchema = z.number().nonnegative()
const dateSchema = z.string().date()

const periodSchema = z.object({ from: dateSchema, to: dateSchema })
export const reportMetaSchema = z.object({
  currency: z.string(),
  period: periodSchema.optional(),
  storeId: z.string(),
  timeZone: z.string(),
})

const salesTotalsSchema = z.object({
  discount: amountSchema,
  itemQuantity: z.number().int().nonnegative(),
  saleCount: z.number().int().nonnegative(),
  subtotal: amountSchema,
  tax: amountSchema,
  total: amountSchema,
})

export const salesOverviewSchema = z.object({
  body: z.object({
    meta: reportMetaSchema.extend({ period: periodSchema }),
    series: z.array(salesTotalsSchema.extend({ date: dateSchema })),
    totals: salesTotalsSchema,
  }),
})

export const bestSellerSchema = z.object({
  barcode: z.string().optional(),
  discount: amountSchema,
  grossSales: amountSchema,
  netSales: amountSchema,
  productName: z.string(),
  quantitySold: z.number().int().nonnegative(),
  rank: z.number().int().positive(),
  sku: z.string(),
  variantId: z.string(),
  variantName: z.string(),
})

export const bestSellersSchema = z.object({
  body: z.object({
    items: z.array(bestSellerSchema),
    meta: reportMetaSchema.extend({ period: periodSchema }),
  }),
})

export const lowStockItemSchema = z.object({
  barcode: z.string().optional(),
  minimumStock: z.number().int().nonnegative(),
  productName: z.string(),
  shortageQuantity: z.number().int().nonnegative(),
  sku: z.string(),
  stock: z.number().int().nonnegative(),
  variantId: z.string(),
  variantName: z.string(),
})

export const lowStockSchema = z.object({
  body: z.object({
    items: z.array(lowStockItemSchema),
    meta: reportMetaSchema,
  }),
})

export type BestSeller = z.infer<typeof bestSellerSchema>
export type LowStockItem = z.infer<typeof lowStockItemSchema>
export type ReportMeta = z.infer<typeof reportMetaSchema>
export type SalesOverview = z.infer<typeof salesOverviewSchema>['body']
