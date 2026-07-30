type ListFilters = Readonly<
  Record<string, boolean | number | string | undefined>
>

export const queryKeys = {
  session: {
    current: () => ['session'] as const,
  },
  catalog: {
    products: (storeId: string, filters: ListFilters) =>
      ['catalog', 'products', storeId, filters] as const,
    product: (storeId: string, productId: string) =>
      ['catalog', 'product', storeId, productId] as const,
  },
  inventory: {
    overview: (storeId: string, filters: ListFilters) =>
      ['inventory', 'overview', storeId, filters] as const,
    movements: (storeId: string, filters: ListFilters) =>
      ['inventory', 'movements', storeId, filters] as const,
  },
  sales: {
    variants: (storeId: string, query: string) =>
      ['sales', 'variants', storeId, query] as const,
    quote: (storeId: string, items: unknown, manualDiscount?: unknown) =>
      ['sales', 'quote', storeId, items, manualDiscount] as const,
    detail: (storeId: string, saleId: string) =>
      ['sales', 'detail', storeId, saleId] as const,
  },
  promotions: {
    list: (storeId: string, filters: ListFilters) =>
      ['promotions', 'list', storeId, filters] as const,
  },
  customers: {
    list: (storeId: string, filters: ListFilters) =>
      ['customers', 'list', storeId, filters] as const,
    detail: (storeId: string, customerId: string) =>
      ['customers', 'detail', storeId, customerId] as const,
    sales: (storeId: string, customerId: string) =>
      ['customers', 'sales', storeId, customerId] as const,
  },
  reports: {
    list: (storeId: string, filters: ListFilters) =>
      ['reports', 'list', storeId, filters] as const,
    salesOverview: (storeId: string, filters: ListFilters) =>
      ['reports', 'sales-overview', storeId, filters] as const,
    bestSellers: (storeId: string, filters: ListFilters) =>
      ['reports', 'best-sellers', storeId, filters] as const,
    lowStock: (storeId: string) => ['reports', 'low-stock', storeId] as const,
  },
} as const
