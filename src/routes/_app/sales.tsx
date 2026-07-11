import { createFileRoute } from '@tanstack/react-router'
import { PlaceholderPage } from '../../shared/components/placeholder-page'

export const Route = createFileRoute('/_app/sales')({
  component: () => (
    <PlaceholderPage
      title="Sales"
      description="The point-of-sale workflow will live here."
    />
  ),
})
