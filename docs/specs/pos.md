# Point of Sale Specification

## Goal

The POS is the highest-priority workflow. A prepared cashier should be able to
search or scan an item, add it to the cart, review automatic promotions, choose
payment, and complete a sale in under 15 seconds under normal network conditions.
The measurement start/end and test dataset are Open.

## Layout

- Desktop and iPad landscape show products and cart side by side. The product
  region contains search, categories, and product results/grid. The cart shows
  items, promotions, discounts, totals, and payment.
- iPad portrait keeps products primary and exposes the cart as a directly
  accessible slide-over with an item count and total on its trigger.
- The checkout action remains visible or predictably reachable without precise
  pointer interaction.

## Product discovery

Search supports name, SKU, and barcode.

- Barcode input can submit immediately when an exact match is returned.
- An exact sellable variant can be added without navigating away.
- Ambiguous product results require variant selection.
- Inactive, unavailable, or out-of-stock behavior follows backend sellability
  rules and clearly explains why an item cannot be added.
- Empty search and request failure preserve the current cart.
- Category browsing is available without requiring a search term.

## Cart

Cart state is temporary client state. It supports add, remove, quantity change,
clear, and authorized manual discount.

- Re-adding the same variant follows the agreed merge rule; default assumption
  is quantity increment, pending backend confirmation.
- Quantity changes are validated against positive integer and sellability rules.
- Remove and clear are deliberate; clearing a non-empty cart requires
  confirmation or an immediate undo affordance.
- Manual discounts are available only to authorized manager-capable users and
  are repriced/validated by the backend.
- Cart state is scoped to the selected store. Changing store with a non-empty
  cart requires an explicit discard decision.
- Refresh persistence, multi-tab behavior, and abandoned-cart lifetime are Open.

## Pricing and promotions

The backend exclusively calculates promotion eligibility and final commercial
totals. The frontend sends the current checkout input, then displays returned
applied promotions, savings, discounts, taxes, and totals.

- The UI must not duplicate promotion-engine rules.
- Repricing occurs after any cart change that can affect totals.
- While repricing, stale totals cannot be submitted as final payment totals.
- Pricing failures preserve editable cart contents and offer retry.
- Promotion names, savings, and final totals are clear and attributable.
- Money uses the store currency and decimal-safe representations.

## Payment and completion

Payment methods are `CASH`, `CARD`, and `TRANSFER`.

1. The cashier selects a method after a current pricing result exists.
2. Any method-specific required information is collected according to the sale
   API contract.
3. The final action shows the amount and method, prevents duplicate submission,
   and creates the sale through an idempotent backend operation.
4. Success clears the completed cart only after a confirmed sale response and
   shows the receipt.
5. A known failure leaves the cart recoverable and tells the cashier what can be
   retried. An unknown/timeout outcome must not invite blind resubmission; the
   client resolves sale status using the idempotency key or lookup contract.

Cash tender/change, external card terminal behavior, and transfer reference
requirements are Open.

## Receipt and sale detail

The completion receipt and `/sales/:id` display items, discounts, promotions,
taxes, and totals. Payment method, sale identifier, timestamp, and store identity
should be included once confirmed by the API contract.

Printing and sending receipts by email or WhatsApp are Future work.

## Acceptance criteria

- A cashier can add by exact barcode/SKU and by name/category browsing.
- Cart add, remove, quantity, clear, and manager discount behavior is covered.
- Every cart-affecting change obtains authoritative backend pricing.
- Applied promotions, savings, taxes, and final total match the pricing response.
- Each payment method can complete a sale once its contract is defined.
- Duplicate activation creates at most one sale, including timeout recovery.
- Success shows a complete receipt and clears only the completed cart.
- iPad portrait and landscape complete the same workflow by touch and keyboard.

