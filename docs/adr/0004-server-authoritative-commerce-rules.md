# 0004: Server-authoritative commerce rules

- Status: Accepted
- Date: 2026-07-11

## Context

Pricing, promotions, inventory availability, taxes, rounding, and sale creation
are business-critical rules. Reimplementing them in the browser risks divergent
totals, stale eligibility decisions, and duplicate transactions.

## Decision

The backend is authoritative for commercial calculations and business rules.
The frontend:

- Sends cart changes for repricing and displays the returned line adjustments,
  promotions, taxes, savings, and totals.
- Does not execute or predict promotion eligibility.
- Uses backend-defined inventory and sellability rules.
- Prevents checkout against stale or pending pricing results.
- Creates sales with backend-supported idempotency and resolves unknown outcomes
  before offering another submission.
- Uses Zod to validate untrusted API data at the application boundary when a
  shared schema is unavailable.

Client-side validation may improve feedback, but it does not replace backend
validation or authorization.

## Consequences

### Positive

- Every channel uses the same commercial rules and totals.
- Rule changes can be deployed without duplicating logic in the frontend.
- Idempotent operations reduce the risk of duplicate sales.

### Negative

- Cart changes that affect totals require network coordination.
- The UI must represent repricing, stale-result, retry, and unknown-outcome
  states explicitly.
- Offline checkout is unavailable unless a future architecture decision defines
  a safe synchronization model.

## Alternatives considered

- A client-side promotion and pricing engine was rejected because it would
  create a second source of truth.
- Blindly retrying timed-out sale requests was rejected because it can create
  duplicate transactions without an idempotency/status contract.

## References

- [Point of sale specification](../specs/pos.md)
- [Promotions specification](../specs/promotions.md)
- [Inventory specification](../specs/inventory.md)
