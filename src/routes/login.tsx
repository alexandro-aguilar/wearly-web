import { Navigate, createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'

import { useSession } from '../features/auth/use-session'

function LoginPage() {
  const loginUrl = import.meta.env.VITE_COGNITO_LOGIN_URL
  const session = useSession()

  if (session.data) {
    return <Navigate to="/dashboard" />
  }

  return (
    <main className="public-page">
      <section className="card" aria-labelledby="login-title">
        <p className="eyebrow">Wearly</p>
        <h1 id="login-title">Sign in</h1>
        <p>Use your organization account to continue to your store.</p>
        {loginUrl ? (
          <a className="primary-action" href={loginUrl}>
            Continue to sign in
          </a>
        ) : (
          <p className="form-error" role="status">
            Sign-in is not configured yet. Contact your administrator.
          </p>
        )}
      </section>
    </main>
  )
}

export const Route = createFileRoute('/login')({
  validateSearch: z.object({ redirect: z.string().optional() }),
  component: LoginPage,
})
