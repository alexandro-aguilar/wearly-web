import { describe, expect, it } from 'vitest'
import { navigationForRole } from '../../../features/auth/permissions'
describe('navigationForRole', () => {
  it('keeps manager-only inventory management out of cashier navigation', () => {
    expect(
      navigationForRole('CASHIER').map((item) => item.label),
    ).not.toContain('Settings')
    expect(navigationForRole('CASHIER').map((item) => item.label)).toContain(
      'Sales',
    )
  })
  it('provides the full management navigation to an admin', () => {
    expect(navigationForRole('ADMIN').map((item) => item.label)).toEqual([
      'Dashboard',
      'Catalog',
      'Inventory',
      'Sales',
      'Promotions',
      'Customers',
      'Reports',
      'Settings',
    ])
  })
})
