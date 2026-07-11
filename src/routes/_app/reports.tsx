import { createFileRoute } from '@tanstack/react-router'
import { PlaceholderPage } from '../../shared/components/placeholder-page'

export const Route = createFileRoute('/_app/reports')({
  component: () => (
    <PlaceholderPage
      title="Reports"
      description="Sales, inventory, product, and promotion reports will appear here."
    />
  ),
})
