import { createFileRoute } from '@tanstack/react-router'
import { PlaceholderPage } from '../../shared/components/placeholder-page'

export const Route = createFileRoute('/_app/inventory')({
  component: () => (
    <PlaceholderPage
      title="Inventory"
      description="Stock levels and inventory alerts will appear here."
    />
  ),
})
