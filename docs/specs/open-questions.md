# Open Questions and Required Contracts

These decisions are intentionally not inferred from the handoff. The provisional
defaults and endpoint shapes live in the versioned
[API v1 contract](api-v1-contract.md); items still marked **Open** below require
product or Wearly Services confirmation before the affected feature is enabled.

## Product and navigation

1. What does `/` redirect to for authenticated and anonymous users?
2. Is `/catalog` a page or a redirect to `/catalog/products`?
3. Is `/sales` the live POS, sales history, or a page containing both?
4. What capabilities belong in Settings?
5. Which actions/routes may each of `ADMIN`, `MANAGER`, and `CASHIER` access?
6. Can users select among stores, and what happens when access is revoked?

## Platform and design

1. What are the minimum supported browser/iPadOS versions and smaller mobile
   viewport requirements?
2. What concrete values back the named color, typography, radius, and shadow
   tokens? The design docs define names and intent but not values.
3. Does the 1200px container apply to POS, which benefits from full width?
4. Which application language, locale, currency, and time-zone sources apply?

## Authentication and security

1. Which Cognito flow, credential fields, MFA/recovery flows, token storage, and
   refresh strategy are required?
2. Is logout local or global Cognito sign-out?
3. What is the forbidden-route experience?
4. What data must be purged from TanStack Query and persistence on logout/store
   change?

## API conventions

1. Base URLs/environments, authentication headers, error envelope, pagination,
   sorting/filter syntax, cancellation, and retry semantics.
2. DTOs and Zod-sharing mechanism for every domain.
3. Currency representation and rounding/tax-inclusion rules.
4. Store time zone and business-day boundaries.
5. Idempotency and status lookup for sale and inventory mutations.
6. Cache freshness and invalidation expectations.

## Catalog and inventory

1. Product/variant identifiers, required fields, validation limits, unique
   constraints, image upload contract, and exact list columns.
2. Product search fields and matching behavior.
3. Pagination defaults and allowed sorts/filters.
4. Sellability rules for inactive/out-of-stock products.
5. Whether initial stock can be entered during product creation.
6. Low-stock threshold semantics and whether stock is per store and variant.
7. Movement filters/details and transfer source/destination representation.
8. Whether adjustment accepts delta or absolute quantity and requires a reason.

## POS and sales

1. Cart/repricing DTOs, merge rules, quantity limits, cart persistence, and
   abandoned cart lifetime.
2. Promotion/pricing response including line adjustments, order adjustments,
   tax, rounding, and stale-price/version detection.
3. Whether an `ADMIN` can apply manager discounts and whether approval/PIN,
   maximum discount, or reason is required.
4. Cash tender/change fields, card terminal integration, and transfer reference.
5. Sale creation idempotency, unknown-outcome recovery, offline behavior, and
   receipt/sale-detail DTO.
6. Exact performance measurement for the under-15-second goal.

## Promotions

1. Exact condition/action schema for all four types.
2. Product, variant, category, brand, quantity, amount, and customer constraints.
3. Priority range, stacking/exclusivity, overlapping promotions, and time-zone
   semantics.
4. Promotion list actions and edit/detail routes.
5. Roles allowed to create, edit, activate, and deactivate promotions.

## Dashboard, customers, and reports

1. Metric definitions, ranking limits, comparison periods, and dashboard APIs.
2. Customer search fields, list columns, pagination, and privacy requirements.
3. Whether customer create/edit or checkout association is in MVP.
4. Report date filters, comparison, pagination, drill-down, and export.
5. Definition of revenue attributed to a promotion and inventory valuation.
