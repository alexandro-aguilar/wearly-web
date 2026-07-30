import type { ReactNode } from 'react'

export function ReportPanel({
  children,
  title,
}: {
  children: ReactNode
  title: string
}) {
  return (
    <article className="report-panel" aria-labelledby={`${title}-title`}>
      <h2 id={`${title}-title`}>{title}</h2>
      {children}
    </article>
  )
}

export function ReportFailure({
  onRetry,
  title,
}: {
  onRetry: () => void
  title: string
}) {
  return (
    <div role="alert">
      <p>We could not load {title.toLowerCase()}. Try again.</p>
      <button type="button" onClick={onRetry}>
        Retry
      </button>
    </div>
  )
}
