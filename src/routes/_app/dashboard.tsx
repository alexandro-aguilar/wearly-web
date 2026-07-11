import { createFileRoute } from '@tanstack/react-router'
import { PlaceholderPage } from '../../shared/components/placeholder-page'

export const Route = createFileRoute('/_app/dashboard')({
  component: () => (
    <PlaceholderPage
      title="Dashboard"
      description="Store performance and alerts will appear here."
    />
  ),
})
