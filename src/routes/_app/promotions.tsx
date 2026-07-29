import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, createFileRoute } from '@tanstack/react-router'

import { useSession } from '../../features/auth/use-session'
import {
  getPromotions,
  updatePromotion,
} from '../../features/promotions/api/promotions'
import { queryKeys } from '../../shared/api/query-keys'

function scheduleLabel(startsAt?: string | null, endsAt?: string | null) {
  if (!startsAt && !endsAt) return 'No schedule'
  const format = (value: string) => new Date(value).toLocaleString()
  if (!startsAt) return `Ends ${format(endsAt ?? '')}`
  if (!endsAt) return `Starts ${format(startsAt)}`
  return `${format(startsAt)} to ${format(endsAt)}`
}

function PromotionsPage() {
  const session = useSession()
  const queryClient = useQueryClient()
  const canManage =
    session.data?.role === 'ADMIN' || session.data?.role === 'MANAGER'
  const promotions = useQuery({
    queryKey: queryKeys.promotions.list(session.data?.store.id ?? '', {}),
    queryFn: getPromotions,
    enabled: Boolean(session.data && canManage),
  })
  const activation = useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) =>
      updatePromotion(id, { active }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['promotions', 'list'] }),
  })

  return (
    <section className="page" aria-labelledby="promotions-title">
      <p className="eyebrow">Promotions</p>
      <h1 id="promotions-title">Promotions</h1>
      {!canManage && (
        <p role="alert">You do not have permission to manage promotions.</p>
      )}
      {canManage && (
        <Link className="primary-action" to="/promotions/new">
          New promotion
        </Link>
      )}
      {promotions.isPending && <p aria-busy="true">Loading promotions…</p>}
      {promotions.isError && (
        <div role="alert">
          <p>We could not load promotions. Try again.</p>
          <button type="button" onClick={() => void promotions.refetch()}>
            Retry
          </button>
        </div>
      )}
      {promotions.data?.length === 0 && (
        <p className="catalog-empty" role="status">
          There are no promotions yet.
        </p>
      )}
      {promotions.data && promotions.data.length > 0 && (
        <ul className="promotion-list" aria-label="Promotions">
          {promotions.data.map((promotion) => (
            <li key={promotion.id}>
              <div>
                <strong>{promotion.name}</strong>
                <span>{promotion.type.replaceAll('_', ' ').toLowerCase()}</span>
                <span>
                  {scheduleLabel(promotion.startsAt, promotion.endsAt)}
                </span>
                <span>Priority {promotion.priority}</span>
              </div>
              <span>{promotion.active ? 'Active' : 'Inactive'}</span>
              <button
                type="button"
                disabled={activation.isPending}
                onClick={() =>
                  activation.mutate({
                    id: promotion.id,
                    active: !promotion.active,
                  })
                }
              >
                {promotion.active ? 'Deactivate' : 'Activate'}
              </button>
            </li>
          ))}
        </ul>
      )}
      {activation.isError && (
        <p className="form-error" role="alert">
          We could not update that promotion. Try again.
        </p>
      )}
    </section>
  )
}

export const Route = createFileRoute('/_app/promotions')({
  component: PromotionsPage,
})
