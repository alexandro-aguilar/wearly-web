import { createFileRoute } from '@tanstack/react-router'
import { PlaceholderPage } from '../../shared/components/placeholder-page'

export const Route = createFileRoute('/_app/promotions')({
  component: () => (
    <PlaceholderPage
      title="Promotions"
      description="Promotion management will be available here."
    />
  ),
})
