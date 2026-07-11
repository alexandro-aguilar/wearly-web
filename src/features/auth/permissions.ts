export type Role = 'ADMIN' | 'MANAGER' | 'CASHIER'

type NavigationItem = {
  label: string
  to:
    | '/dashboard'
    | '/catalog/products'
    | '/inventory'
    | '/sales'
    | '/promotions'
    | '/customers'
    | '/reports'
    | '/settings'
  roles: readonly Role[]
}

const navigation: readonly NavigationItem[] = [
  {
    label: 'Dashboard',
    to: '/dashboard',
    roles: ['ADMIN', 'MANAGER', 'CASHIER'],
  },
  {
    label: 'Catalog',
    to: '/catalog/products',
    roles: ['ADMIN', 'MANAGER', 'CASHIER'],
  },
  {
    label: 'Inventory',
    to: '/inventory',
    roles: ['ADMIN', 'MANAGER', 'CASHIER'],
  },
  { label: 'Sales', to: '/sales', roles: ['ADMIN', 'MANAGER', 'CASHIER'] },
  {
    label: 'Promotions',
    to: '/promotions',
    roles: ['ADMIN', 'MANAGER', 'CASHIER'],
  },
  {
    label: 'Customers',
    to: '/customers',
    roles: ['ADMIN', 'MANAGER', 'CASHIER'],
  },
  { label: 'Reports', to: '/reports', roles: ['ADMIN', 'MANAGER'] },
  { label: 'Settings', to: '/settings', roles: ['ADMIN'] },
]

export function navigationForRole(role: Role) {
  return navigation.filter((item) => item.roles.includes(role))
}
