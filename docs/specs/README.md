# Wearly Web Specifications

## Status

Draft specification derived from `Handoff.md`. These documents define the MVP
frontend behavior. The handoff remains the product source; the design documents
under `docs/design/` remain the visual source of truth.

Delivery sequencing and phase gates are defined in the
[implementation plan](../IMPLEMENTATION_PLAN.md).

## Product outcome

Wearly Web is a touch-first POS and retail-management application for small and
medium clothing stores. The primary experience is iPad Safari. Chrome, Edge,
and macOS Safari are also supported.

The cashier must be able to find a product, add it to a cart, review automatic
promotions, take payment, and complete a sale in under 15 seconds. Store owners
must be able to manage products, stock, promotions, customers, and reports
without technical training.

## Specification map

| Area | Specification |
| --- | --- |
| Architecture and cross-cutting behavior | [foundation.md](foundation.md) |
| Authentication, authorization, and application shell | [authentication-and-shell.md](authentication-and-shell.md) |
| Dashboard | [dashboard.md](dashboard.md) |
| Catalog | [catalog.md](catalog.md) |
| Inventory | [inventory.md](inventory.md) |
| Point of sale and checkout | [pos.md](pos.md) |
| Promotions | [promotions.md](promotions.md) |
| Customers and reports | [customers-and-reports.md](customers-and-reports.md) |
| Versioned frontend–backend interface | [api-v1-contract.md](api-v1-contract.md) |
| Missing decisions and backend contracts | [open-questions.md](open-questions.md) |

## Priority

MVP delivery order follows the handoff:

1. Authentication
2. Catalog
3. Inventory
4. POS
5. Promotions
6. Customers
7. Reports

The dashboard and application shell are supporting surfaces. Settings is a
declared route, but its capabilities are not defined and are therefore outside
the specified MVP until clarified.

## Requirement language

- **Must** is required for MVP acceptance.
- **Should** is expected unless a documented constraint prevents it.
- **May** is optional.
- Items marked **Future** are explicitly outside MVP.
- Items marked **Open** require product or backend confirmation before coding.

## Definition of done

A feature is complete when:

- Its observable acceptance criteria pass in automated tests.
- Loading, empty, error, success, and relevant disabled states are covered.
- Role restrictions are enforced in both the UI and backend; UI restrictions
  are not treated as a security boundary.
- Keyboard and touch operation work, focus is visible, and controls have
  accessible names.
- The layout works on iPad landscape, iPad portrait, and supported desktop
  browsers.
- Raw API errors are never displayed.
- Repository test, typecheck, lint, and build commands pass.
