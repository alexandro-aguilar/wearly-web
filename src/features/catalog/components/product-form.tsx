import { useState } from 'react'
import { useForm } from 'react-hook-form'

import type { ProductInput } from '../api/products'

type ProductFormProps = {
  initialValues?: ProductInput
  onSubmit: (input: ProductInput) => Promise<void>
  submitLabel: string
}

export function ProductForm({
  initialValues,
  onSubmit,
  submitLabel,
}: ProductFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProductInput>({ defaultValues: initialValues })
  const [saveError, setSaveError] = useState<string>()
  return (
    <form
      className="catalog-form"
      onSubmit={(event) => {
        void handleSubmit(async (values) => {
          try {
            setSaveError(undefined)
            await onSubmit(values)
          } catch (error) {
            setSaveError(
              error instanceof Error
                ? error.message
                : 'We could not save this product.',
            )
          }
        })(event)
      }}
    >
      <label>
        Name
        <input
          {...register('name', { required: 'Enter a product name.' })}
          aria-invalid={Boolean(errors.name)}
        />
      </label>
      {errors.name && (
        <p className="form-error" role="alert">
          {errors.name.message}
        </p>
      )}
      <label>
        Description
        <textarea {...register('description')} />
      </label>
      <label>
        Category ID
        <input {...register('categoryId')} />
      </label>
      <label>
        Brand ID
        <input {...register('brandId')} />
      </label>
      {saveError && (
        <p className="form-error" role="alert">
          {saveError}
        </p>
      )}
      <button className="primary-action" disabled={isSubmitting} type="submit">
        {isSubmitting ? 'Saving…' : submitLabel}
      </button>
    </form>
  )
}
