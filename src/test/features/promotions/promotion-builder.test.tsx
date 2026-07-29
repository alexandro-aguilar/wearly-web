import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'

import { PromotionBuilder } from '../../../features/promotions/components/promotion-builder'

vi.mock('@tanstack/react-router', () => ({
  useBlocker: () => ({ status: 'idle' }),
}))

describe('PromotionBuilder', () => {
  it('changes rule type without a discard prompt when only general details changed', async () => {
    const user = userEvent.setup()
    render(
      <PromotionBuilder storeTimeZone="America/Merida" onSubmit={vi.fn()} />,
    )

    await user.type(screen.getByLabelText('Name'), 'Weekend offer')
    await user.selectOptions(
      screen.getByLabelText('Promotion type'),
      'MIXED_COMBO',
    )

    expect(
      screen.queryByRole('dialog', {
        name: 'Discard incompatible rule details?',
      }),
    ).not.toBeInTheDocument()
    expect(screen.getByLabelText('Second selector value')).toBeVisible()
  })

  it('confirms and clears incompatible rule fields before changing type', async () => {
    const user = userEvent.setup()
    render(
      <PromotionBuilder storeTimeZone="America/Merida" onSubmit={vi.fn()} />,
    )

    await user.type(screen.getByLabelText('Selector value'), 'tops')
    await user.selectOptions(
      screen.getByLabelText('Promotion type'),
      'BUY_X_GET_Y',
    )

    expect(
      screen.getByRole('dialog', {
        name: 'Discard incompatible rule details?',
      }),
    ).toBeVisible()
    await user.click(
      screen.getByRole('button', { name: 'Discard rule details' }),
    )

    expect(screen.getByLabelText('Eligible quantity')).toHaveValue('')
    expect(screen.getByLabelText('Selector value')).toHaveValue('')
  })
})
