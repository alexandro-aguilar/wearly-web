type PlaceholderPageProps = {
  description: string
  title: string
}

export function PlaceholderPage({ description, title }: PlaceholderPageProps) {
  return (
    <section className="page" aria-labelledby="page-title">
      <p className="eyebrow">Workspace</p>
      <h1 id="page-title">{title}</h1>
      <p>{description}</p>
    </section>
  )
}
