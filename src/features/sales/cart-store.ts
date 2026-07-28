import { create } from 'zustand'

export type CartItem = {
  variantId: string
  productName: string
  sku: string
  quantity: number
}

export type ManualDiscount = { amount: string; reason: string }

type AddableItem = Omit<CartItem, 'quantity'>

type CartState = {
  items: CartItem[]
  manualDiscount?: ManualDiscount
  add: (item: AddableItem) => void
  clear: () => void
  clearIfMatches: (items: CartItem[]) => void
  remove: (variantId: string) => void
  setManualDiscount: (discount?: ManualDiscount) => void
  setQuantity: (variantId: string, quantity: number) => void
}

function matches(left: CartItem[], right: CartItem[]) {
  return JSON.stringify(left) === JSON.stringify(right)
}

export const useCartStore = create<CartState>((set) => ({
  items: [],
  add: (item) =>
    set((state) => {
      const existing = state.items.find(
        ({ variantId }) => variantId === item.variantId,
      )
      if (!existing)
        return { items: [...state.items, { ...item, quantity: 1 }] }

      return {
        items: state.items.map((cartItem) =>
          cartItem.variantId === item.variantId
            ? { ...cartItem, quantity: cartItem.quantity + 1 }
            : cartItem,
        ),
      }
    }),
  clear: () => set({ items: [], manualDiscount: undefined }),
  clearIfMatches: (items) =>
    set((state) =>
      matches(state.items, items)
        ? { items: [], manualDiscount: undefined }
        : {},
    ),
  remove: (variantId) =>
    set((state) => ({
      items: state.items.filter((item) => item.variantId !== variantId),
    })),
  setManualDiscount: (manualDiscount) => set({ manualDiscount }),
  setQuantity: (variantId, quantity) =>
    set((state) => ({
      items:
        quantity < 1 || !Number.isInteger(quantity)
          ? state.items.filter((item) => item.variantId !== variantId)
          : state.items.map((item) =>
              item.variantId === variantId ? { ...item, quantity } : item,
            ),
    })),
}))
