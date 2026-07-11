import { Link, Outlet, createFileRoute } from '@tanstack/react-router'
import { Menu } from 'lucide-react'

const navigation = [
  { label: 'Dashboard', to: '/dashboard' },
  { label: 'Catalog', to: '/catalog/products' },
  { label: 'Inventory', to: '/inventory' },
  { label: 'Sales', to: '/sales' },
  { label: 'Promotions', to: '/promotions' },
  { label: 'Customers', to: '/customers' },
  { label: 'Reports', to: '/reports' },
  { label: 'Settings', to: '/settings' },
] as const

function AppLayout() {
  return (
    <div className="app-layout">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <header className="app-header">
        <button
          className="icon-button"
          type="button"
          aria-label="Open navigation"
        >
          <Menu aria-hidden="true" />
        </button>
        <Link className="brand" to="/dashboard">
          Wearly
        </Link>
        <span className="store-context">Store not selected</span>
      </header>
      <aside className="sidebar" aria-label="Primary navigation">
        <nav>
          <ul>
            {navigation.map((item) => (
              <li key={item.to}>
                <Link to={item.to} activeProps={{ 'aria-current': 'page' }}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
      <main className="main-content" id="main-content" tabIndex={-1}>
        <Outlet />
      </main>
    </div>
  )
}

export const Route = createFileRoute('/_app')({ component: AppLayout })
