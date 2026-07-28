import {
  Link,
  Navigate,
  Outlet,
  createFileRoute,
  useRouterState,
} from '@tanstack/react-router'
import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Menu, X } from 'lucide-react'

import { navigationForRole } from '../features/auth/permissions'
import { SessionGate } from '../features/auth/session-gate'
import { sessionSchema } from '../features/auth/session'
import { useSession } from '../features/auth/use-session'
import { useCartStore } from '../features/sales/cart-store'
import { queryKeys } from '../shared/api/query-keys'

function AppLayout() {
  const session = useSession()
  const queryClient = useQueryClient()
  const currentPath = useRouterState({ select: (state) => state.location.href })
  const [navigationOpen, setNavigationOpen] = useState(false)
  const [isChangingStore, setIsChangingStore] = useState(false)
  const [storeError, setStoreError] = useState(false)
  const [pendingStoreId, setPendingStoreId] = useState<string>()
  const cartItems = useCartStore((state) => state.items)
  const clearCart = useCartStore((state) => state.clear)

  const state = session.isPending
    ? 'loading'
    : session.isError
      ? 'error'
      : session.data
        ? 'authenticated'
        : 'signed-out'

  if (state === 'signed-out') {
    return <Navigate to="/login" search={{ redirect: currentPath }} />
  }

  async function changeStore(storeId: string, discardCart = false) {
    setIsChangingStore(true)
    setStoreError(false)
    try {
      const response = await fetch('/api/v1/session/store', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ storeId }),
      })

      if (!response.ok) {
        throw new Error('Store change failed')
      }

      const nextSession = sessionSchema.parse(await response.json())
      queryClient.removeQueries({
        predicate: (query) => query.queryKey[0] !== 'session',
      })
      queryClient.setQueryData(queryKeys.session.current(), nextSession)
      if (discardCart) clearCart()
    } catch {
      setStoreError(true)
    } finally {
      setIsChangingStore(false)
    }
  }

  function requestStoreChange(storeId: string) {
    if (cartItems.length > 0) {
      setPendingStoreId(storeId)
      return
    }
    void changeStore(storeId)
  }

  function signOut() {
    queryClient.clear()
    window.location.assign('/login')
  }

  return (
    <SessionGate state={state} onRetry={() => void session.refetch()}>
      <div className="app-layout">
        <a className="skip-link" href="#main-content">
          Skip to content
        </a>
        <header className="app-header">
          <button
            className="icon-button"
            type="button"
            aria-label={navigationOpen ? 'Close navigation' : 'Open navigation'}
            aria-expanded={navigationOpen}
            aria-controls="primary-navigation"
            onClick={() => setNavigationOpen((open) => !open)}
          >
            {navigationOpen ? (
              <X aria-hidden="true" />
            ) : (
              <Menu aria-hidden="true" />
            )}
          </button>
          <Link className="brand" to="/dashboard">
            Wearly
          </Link>
          {session.data && (
            <label className="store-context">
              <span className="visually-hidden">Selected store</span>
              <select
                value={session.data.store.id}
                disabled={
                  isChangingStore || session.data.availableStores.length < 2
                }
                onChange={(event) => requestStoreChange(event.target.value)}
              >
                {session.data.availableStores.map((store) => (
                  <option key={store.id} value={store.id}>
                    {store.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          <button className="secondary-action" type="button" onClick={signOut}>
            Sign out
          </button>
          {storeError && (
            <p className="form-error" role="status">
              We could not change stores. Try again.
            </p>
          )}
          {pendingStoreId && (
            <div
              className="store-change-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="store-change-title"
            >
              <h2 id="store-change-title">Discard current cart?</h2>
              <p>
                Changing stores clears the current cart because carts are scoped
                to a store.
              </p>
              <button
                type="button"
                disabled={isChangingStore}
                onClick={() => {
                  void changeStore(pendingStoreId, true)
                  setPendingStoreId(undefined)
                }}
              >
                Discard cart and change store
              </button>
              <button
                type="button"
                className="secondary-action"
                disabled={isChangingStore}
                onClick={() => setPendingStoreId(undefined)}
              >
                Keep current store
              </button>
            </div>
          )}
        </header>
        <aside
          className={navigationOpen ? 'sidebar sidebar-open' : 'sidebar'}
          id="primary-navigation"
          aria-label="Primary navigation"
        >
          <nav>
            <ul>
              {session.data &&
                navigationForRole(session.data.role).map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      activeProps={{ 'aria-current': 'page' }}
                      onClick={() => setNavigationOpen(false)}
                    >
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
    </SessionGate>
  )
}

export const Route = createFileRoute('/_app')({ component: AppLayout })
