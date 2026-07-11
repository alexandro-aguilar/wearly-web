import { createFileRoute } from '@tanstack/react-router'
import { PlaceholderPage } from '../../shared/components/placeholder-page'

export const Route = createFileRoute('/_app/customers')({
  component: () => (
    <PlaceholderPage
      title="Customers"
      description="Customer search and history will appear here."
    />
  ),
})
