import { createFileRoute } from '@tanstack/react-router'
import { PlaceholderPage } from '../../shared/components/placeholder-page'

export const Route = createFileRoute('/_app/settings')({
  component: () => (
    <PlaceholderPage
      title="Settings"
      description="Settings are intentionally on hold until their product scope is defined."
    />
  ),
})
