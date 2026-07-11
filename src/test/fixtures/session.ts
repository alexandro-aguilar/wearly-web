export const sessionFixture = {
  user: { id: 'usr_1', displayName: 'A. Rivera' },
  role: 'CASHIER',
  store: {
    id: 'store_1',
    name: 'Centro',
    currency: 'MXN',
    timeZone: 'America/Merida',
  },
  availableStores: [{ id: 'store_1', name: 'Centro' }],
} as const
