import { useBlocker } from '@tanstack/react-router'
import { useState } from 'react'
import {
  FormProvider,
  useForm,
  useFormContext,
  useWatch,
} from 'react-hook-form'

import { ApiClientError } from '../../../shared/api/api-client'
import type { PromotionFormValues, PromotionType } from '../rules'
import { buildPromotion, promotionSummary } from '../rules'

const defaultValues: PromotionFormValues = {
  active: true,
  actionKind: 'PERCENTAGE_DISCOUNT',
  actionValue: '',
  description: '',
  endsAt: '',
  name: '',
  priority: '0',
  quantity: '',
  secondSelectorField: 'category',
  secondSelectorValue: '',
  selectorField: 'category',
  selectorValue: '',
  startsAt: '',
  type: 'FIXED_COMBO',
}

function hasIncompatibleRuleDetails(values: PromotionFormValues) {
  return Boolean(
    values.actionValue.trim() ||
    values.quantity?.trim() ||
    values.selectorValue?.trim() ||
    values.secondSelectorValue?.trim() ||
    values.actionKind !== defaultValues.actionKind,
  )
}

type PromotionBuilderProps = {
  storeTimeZone: string
  onSubmit: (input: ReturnType<typeof buildPromotion>) => Promise<unknown>
}

function SelectorFields({ second = false }: { second?: boolean }) {
  const { register } = useFormContext<PromotionFormValues>()
  return (
    <div className="promotion-rule-fields">
      <label>
        {second ? 'Second selector' : 'Selector'} type
        <select {...register(second ? 'secondSelectorField' : 'selectorField')}>
          <option value="category">Category ID</option>
          <option value="productId">Product ID</option>
          <option value="variantId">Variant ID</option>
          <option value="brand">Brand ID</option>
        </select>
      </label>
      <label>
        {second ? 'Second selector' : 'Selector'} value
        <input
          {...register(second ? 'secondSelectorValue' : 'selectorValue')}
        />
      </label>
    </div>
  )
}

function QuantityField() {
  const { register } = useFormContext<PromotionFormValues>()
  return (
    <label>
      Eligible quantity
      <input {...register('quantity')} inputMode="numeric" />
    </label>
  )
}

function ActionValueField({ label }: { label: string }) {
  const { register } = useFormContext<PromotionFormValues>()
  return (
    <label>
      {label}
      <input {...register('actionValue')} inputMode="decimal" />
    </label>
  )
}

function RuleFields({ type }: { type: PromotionType }) {
  const { register } = useFormContext<PromotionFormValues>()
  switch (type) {
    case 'FIXED_COMBO':
      return (
        <>
          <SelectorFields />
          <QuantityField />
          <ActionValueField label="Fixed combo price" />
        </>
      )
    case 'MIXED_COMBO':
      return (
        <>
          <SelectorFields />
          <SelectorFields second />
          <ActionValueField label="Fixed combo price" />
        </>
      )
    case 'PERCENTAGE_DISCOUNT':
      return (
        <>
          <SelectorFields />
          <label>
            Discount type
            <select {...register('actionKind')}>
              <option value="PERCENTAGE_DISCOUNT">Percentage discount</option>
              <option value="FIXED_DISCOUNT">Fixed discount</option>
            </select>
          </label>
          <ActionValueField label="Discount value" />
        </>
      )
    case 'BUY_X_GET_Y':
      return (
        <>
          <QuantityField />
          <SelectorFields />
          <ActionValueField label="Cheapest-item discount percentage" />
        </>
      )
  }
}

export function PromotionBuilder({
  storeTimeZone,
  onSubmit,
}: PromotionBuilderProps) {
  const form = useForm<PromotionFormValues>({ defaultValues })
  const {
    formState: { isDirty, isSubmitting },
    getValues,
    handleSubmit,
    register,
    reset,
    setError,
    setValue,
  } = form
  const [formError, setFormError] = useState<string>()
  const [pendingType, setPendingType] = useState<PromotionType>()
  const values = {
    ...defaultValues,
    ...useWatch({ control: form.control }),
  }
  const type = values.type
  const blocker = useBlocker({
    shouldBlockFn: () => isDirty,
    enableBeforeUnload: isDirty,
    withResolver: true,
  })

  function changeType(nextType: PromotionType) {
    if (nextType === type) return
    if (hasIncompatibleRuleDetails(values)) {
      setPendingType(nextType)
      return
    }
    setValue('type', nextType, { shouldDirty: true })
  }

  function discardRulesAndChangeType() {
    if (!pendingType) return
    const current = getValues()
    reset(
      {
        ...defaultValues,
        name: current.name,
        description: current.description,
        startsAt: current.startsAt,
        endsAt: current.endsAt,
        priority: current.priority,
        active: current.active,
        type: pendingType,
      },
      { keepDefaultValues: true },
    )
    setPendingType(undefined)
  }

  return (
    <FormProvider {...form}>
      <form
        className="promotion-builder"
        onSubmit={(event) =>
          void handleSubmit(async (submittedValues) => {
            try {
              setFormError(undefined)
              await onSubmit(buildPromotion(submittedValues))
              reset(submittedValues)
            } catch (error) {
              const message =
                error instanceof ApiClientError &&
                error.code === 'VALIDATION_ERROR'
                  ? 'This promotion has an invalid rule. Review the details and try again.'
                  : error instanceof ApiClientError &&
                      error.code === 'FORBIDDEN'
                    ? 'You do not have permission to save promotions.'
                    : error instanceof Error
                      ? error.message
                      : 'We could not save this promotion.'
              setFormError(message)
              setError('root', { message })
            }
          })(event)
        }
      >
        <fieldset>
          <legend>Promotion details</legend>
          <label>
            Name
            <input {...register('name')} required />
          </label>
          <label>
            Description
            <textarea {...register('description')} />
          </label>
          <label>
            Promotion type
            <select
              value={type}
              onChange={(event) =>
                changeType(event.target.value as PromotionType)
              }
            >
              <option value="FIXED_COMBO">Fixed combo</option>
              <option value="MIXED_COMBO">Mixed combo</option>
              <option value="PERCENTAGE_DISCOUNT">Percentage discount</option>
              <option value="BUY_X_GET_Y">Buy X Get Y</option>
            </select>
          </label>
          <label>
            Priority
            <input {...register('priority')} inputMode="numeric" required />
          </label>
          <label className="checkbox-label">
            <input {...register('active')} type="checkbox" /> Active
          </label>
          <label>
            Starts at ({storeTimeZone})
            <input {...register('startsAt')} type="datetime-local" />
          </label>
          <label>
            Ends at ({storeTimeZone})
            <input {...register('endsAt')} type="datetime-local" />
          </label>
        </fieldset>
        <fieldset>
          <legend>Rule</legend>
          <RuleFields type={type} />
        </fieldset>
        <section
          className="promotion-summary"
          aria-live="polite"
          aria-labelledby="promotion-summary-title"
        >
          <h2 id="promotion-summary-title">Rule summary</h2>
          <p>{promotionSummary(values)}</p>
        </section>
        {formError && (
          <p className="form-error" role="alert">
            {formError}
          </p>
        )}
        <button
          className="primary-action"
          disabled={isSubmitting}
          type="submit"
        >
          {isSubmitting ? 'Saving promotion…' : 'Save promotion'}
        </button>
      </form>
      {pendingType && (
        <div
          className="confirmation-dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby="type-change-title"
        >
          <h2 id="type-change-title">Discard incompatible rule details?</h2>
          <p>
            Changing promotion type removes the current rule details. Your
            general promotion details will remain.
          </p>
          <button type="button" onClick={discardRulesAndChangeType}>
            Discard rule details
          </button>
          <button
            type="button"
            className="secondary-action"
            onClick={() => setPendingType(undefined)}
          >
            Keep current type
          </button>
        </div>
      )}
      {blocker.status === 'blocked' && (
        <div
          className="confirmation-dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby="leave-promotion-title"
        >
          <h2 id="leave-promotion-title">Discard unsaved promotion?</h2>
          <p>Your promotion changes have not been saved.</p>
          <button type="button" onClick={blocker.proceed}>
            Discard changes
          </button>
          <button
            type="button"
            className="secondary-action"
            onClick={blocker.reset}
          >
            Keep editing
          </button>
        </div>
      )}
    </FormProvider>
  )
}
