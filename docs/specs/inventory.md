# Inventory Specification

## Inventory overview

`/inventory` displays current stock, minimum stock, and low-stock indicators for
the selected store at variant level where stock differs by variant.

- Low-stock and out-of-stock statuses are computed by the backend or from an
  explicit shared rule; the frontend must not invent threshold logic.
- Status uses text/iconography in addition to color.
- The overview supports an actionable empty state and retryable error state.
- Search, filters, sorting, and pagination are Open because the handoff does not
  define them, even though they may be required at production scale.

## Inventory movements

`/inventory/movements` displays movement type, quantity, previous stock, new
stock, and timestamp. Supported types are `SALE`, `PURCHASE`,
`MANUAL_ADJUSTMENT`, `RETURN`, and `TRANSFER`.

- Unknown future movement types render a safe fallback rather than breaking the
  page.
- Quantity direction is unambiguous and is not communicated by color alone.
- Timestamps are shown in the selected store's time zone when defined.
- Movement history is read-only and uses stable server ordering.
- Which product/variant/store identifiers and filters are displayed is Open.

## Manual adjustment

Only `MANAGER` and `ADMIN` may access or submit a manual adjustment.

The interaction must identify the store and variant, accept an adjustment
value, and show the resulting stock or backend preview. Whether the API accepts
a delta or an absolute quantity, and whether a reason is required, is Open.

- Negative or otherwise invalid values are rejected according to the backend
  rule before submission when that rule is known.
- The confirmation clearly states the item and stock change.
- Submission is idempotent or protected against duplicate activation.
- On success, inventory overview, affected product stock, and movement history
  are refreshed consistently.
- On conflict from concurrent stock changes, stale data is not presented as a
  success; the latest value is shown and the user can retry.

## Acceptance criteria

- Current, minimum, low, and out-of-stock information is understandable without
  relying on color.
- All declared movement types render with previous and resulting stock.
- Cashiers cannot see or invoke manual adjustment; managers and admins can.
- A successful adjustment appears in current stock and movement history.
- Concurrent update and API failure paths retain a safe, recoverable state.

