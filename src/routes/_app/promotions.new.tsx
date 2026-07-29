import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createFileRoute, useNavigate } from '@tanstack/react-router'

import { useSession } from '../../features/auth/use-session'
import { createPromotion } from '../../features/promotions/api/promotions'
import { PromotionBuilder } from '../../features/promotions/components/promotion-builder'

function NewPromotionPage() {
  const navigate = useNavigate()
  const session = useSession()
  const queryClient = useQueryClient()
  const mutation = useMutation({
    mutationFn: createPromotion,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['promotions', 'list'] })
      await navigate({ to: '/promotions', ignoreBlocker: true })
    },
  })
  const canManage =
    session.data?.role === 'ADMIN' || session.data?.role === 'MANAGER'
  if (!session.data) return null
  if (!canManage)
    return <p role="alert">You do not have permission to create promotions.</p>
  return (
    <section className="page" aria-labelledby="new-promotion-title">
      <p className="eyebrow">Promotions</p>
      <h1 id="new-promotion-title">New promotion</h1>
      <PromotionBuilder
        storeTimeZone={session.data.store.timeZone}
        onSubmit={mutation.mutateAsync}
      />
    </section>
  )
}

export const Route = createFileRoute('/_app/promotions/new')({
  component: NewPromotionPage,
})
