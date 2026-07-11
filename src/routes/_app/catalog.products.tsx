import { createFileRoute } from '@tanstack/react-router'
import { PlaceholderPage } from '../../shared/components/placeholder-page'

export const Route = createFileRoute('/_app/catalog/products')({
  component: () => (
    <PlaceholderPage
      title="Catalog"
      description="Products and variants will be managed here."
    />
  ),
})
