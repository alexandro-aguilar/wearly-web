import { z } from 'zod'

const moneySchema = z.string().regex(/^\d+(?:\.\d{1,2})?$/)

export const customerSchema = z.object({
  id: z.string(),
  name: z.string(),
  phone: z.string().nullable().optional(),
  email: z.string().email().nullable().optional(),
  birthday: z.string().nullable().optional(),
  totalPurchases: moneySchema,
})

export const customerListItemSchema = customerSchema.pick({
  id: true,
  name: true,
  phone: true,
  email: true,
})

export const customerPageSchema = z.object({
  items: z.array(customerListItemSchema),
  page: z.number().int().positive(),
  pageSize: z.number().int().positive(),
  total: z.number().int().nonnegative(),
})

export const customerSaleSchema = z.object({
  id: z.string(),
  createdAt: z.string().datetime(),
  total: moneySchema,
})

export const customerSalePageSchema = z.object({
  items: z.array(customerSaleSchema),
  page: z.number().int().positive(),
  pageSize: z.number().int().positive(),
  total: z.number().int().nonnegative(),
})

export type Customer = z.infer<typeof customerSchema>
export type CustomerListItem = z.infer<typeof customerListItemSchema>
export type CustomerPage = z.infer<typeof customerPageSchema>
export type CustomerSale = z.infer<typeof customerSaleSchema>
export type CustomerSalePage = z.infer<typeof customerSalePageSchema>
