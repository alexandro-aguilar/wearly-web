import { createFileRoute } from '@tanstack/react-router'

function LoginPage() {
  return (
    <main className="public-page">
      <section className="card" aria-labelledby="login-title">
        <p className="eyebrow">Wearly</p>
        <h1 id="login-title">Sign in</h1>
        <p>
          Authentication will be connected when the Cognito flow and credential
          contract are confirmed.
        </p>
        <a className="secondary-action" href="/">
          Back to home
        </a>
      </section>
    </main>
  )
}

export const Route = createFileRoute('/login')({ component: LoginPage })
