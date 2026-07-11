# Wearly API v1 Contract

## Status and scope

**Version:** `1.0.0-draft`  
**Owner:** Wearly Services and Wearly Web  
**Effective for:** Phase 0 contract fixtures and all MVP frontend slices

This document proposes the versioned integration contract between Wearly Web and
Wearly Services. It makes explicit the frontend assumptions that are not fully
specified by the service feature documents. Once ratified, a service
implementation must preserve these shapes and behaviors within `/api/v1`;
incompatible changes require a new API version or a documented migration.

This is a contract, not permission to implement deferred business features.
`Open` items below block only the affected payment or product feature.

## Common conventions

- Base URL is supplied by `VITE_API_BASE_URL`; every path below is relative to
  that URL and begins with `/api/v1`.
- Requests and responses use `application/json; charset=utf-8` unless an
  endpoint explicitly documents another content type.
- Authenticated requests use `Authorization: Bearer <access-token>`. The
  client never sends an authoritative `storeId`, role, price, tax, discount, or
  stock value; the service derives them from the authenticated principal and
  current store context.
- Money is a decimal string in the store currency, for example `"499.00"`.
  Quantities are positive integers. Date-times are ISO 8601 UTC strings; report
  periods are interpreted in the store time zone returned by session context.
- Every response includes `X-Request-Id`. Clients may send one for tracing.
- List requests use `page` (one-based, default `1`, maximum `100`) and
  `pageSize` (default `25`, maximum `100`). Responses use
  `{ "items": [], "page": 1, "pageSize": 25, "total": 0 }`.
- A missing resource outside the caller's store returns `404`, not `403`.

### Error envelope

All non-2xx responses use:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed.",
    "details": [
      { "field": "items[0].quantity", "code": "MIN_VALUE", "message": "Must be at least 1." }
    ],
    "requestId": "req_123"
  }
}
```

`message` is safe for a user only when the frontend explicitly maps the error
code; otherwise the frontend displays a local generic message. Stable codes:
`VALIDATION_ERROR` (400), `UNAUTHENTICATED` (401), `FORBIDDEN` (403),
`NOT_FOUND` (404), `CONFLICT` (409), `STALE_PRICING` (409),
`IDEMPOTENCY_CONFLICT` (409), `RATE_LIMITED` (429), and `INTERNAL_ERROR`
(500). Field details are present only for validation failures.

### Caching, cancellation, and concurrency

- Safe `GET` responses include an `ETag`; mutations accept `If-Match` when a
  mutable resource has an `etag` field. A mismatch returns `409 CONFLICT` with
  code `VERSION_CONFLICT` and the current resource version when safe to expose.
- The client may cancel any request. A canceled request has no implied retry.
- The client retries only idempotent reads and only transient failures
  (`408`, `429`, `502`, `503`, `504`). It never automatically retries a sale or
  inventory mutation.
- Successful mutations return the changed resource or `{ "id": "…", "etag":
  "…" }`, enabling targeted query invalidation.

## Authentication and store context

Authentication uses Cognito Authorization Code with PKCE. Tokens are held in
the Cognito client/session mechanism rather than local storage. Wearly Web
obtains and refreshes access tokens through that flow; Wearly Services only
validates bearer JWTs and does not expose password or refresh-token endpoints.

The application obtains display and authorization context from:

```text
GET /api/v1/session
```

```json
{
  "user": { "id": "usr_1", "displayName": "A. Rivera" },
  "role": "CASHIER",
  "store": { "id": "store_1", "name": "Centro", "currency": "MXN", "timeZone": "America/Merida" },
  "availableStores": [{ "id": "store_1", "name": "Centro" }]
}
```

`POST /api/v1/session/store` accepts `{ "storeId": "store_2" }` only when
the authenticated principal is assigned to that store and returns the complete
session payload. The selected store is server-validated and becomes the context
for subsequent requests. `401` means the web app clears session, Query cache,
and cart state; `403` means it renders the agreed forbidden state. MFA and
account recovery are handled by the Cognito-hosted flow in MVP. Logout is local
sign-out; global Cognito sign-out is future work.

Capability baseline: `ADMIN` and `MANAGER` manage catalog, inventory,
promotions, customers, sales, and reports; `CASHIER` reads catalog, inventory,
active promotions, customers, and limited sales history, and completes sales.
Only `ADMIN` and `MANAGER` can adjust inventory or apply a manual discount.

## Catalog and inventory

```text
GET   /api/v1/products?q=&categoryId=&active=&sort=&page=&pageSize=
GET   /api/v1/products/:id
POST  /api/v1/products
PATCH /api/v1/products/:id
DELETE /api/v1/products/:id
GET   /api/v1/variants?productId=&q=&barcode=&active=&lowStock=&page=&pageSize=
POST  /api/v1/variants
PATCH /api/v1/variants/:id
GET   /api/v1/inventory?status=&q=&page=&pageSize=
GET   /api/v1/inventory/movements?variantId=&type=&from=&to=&page=&pageSize=
POST  /api/v1/inventory/adjustments
```

Allowed product sorts are `name`, `createdAt`, and `updatedAt`; prefix `-` for
descending order. `q` matches name, SKU, or barcode. Product and variant DTOs
include `id`, `etag`, `name`, `active`, category/brand references as applicable,
and a `variants` collection on product detail. A variant includes `sku`, optional
`barcode`, `price`, `cost`, `minimumStock`, `stock`, and
`stockStatus` (`IN_STOCK`, `LOW_STOCK`, `OUT_OF_STOCK`, or `UNAVAILABLE`).
Images are not an MVP API surface; a variant may expose an optional safe
`imageUrl` only when the service has one.

An inventory adjustment body is
`{ "variantId": "…", "quantity": 3, "reason": "Cycle count", "idempotencyKey": "uuid" }`.
`quantity` is a non-zero delta. The response includes the append-only movement
with `previousStock`, `newStock`, and `createdAt`. Duplicate keys return the
original successful result. Negative resulting stock returns
`409 INSUFFICIENT_STOCK`.

## Pricing and sales

Every commercial cart change uses the same authoritative pricing endpoint:

```text
POST /api/v1/checkout/quote
```

```json
{
  "items": [{ "variantId": "variant_1", "quantity": 2 }],
  "manualDiscount": { "amount": "50.00", "reason": "Manager approval" }
}
```

`manualDiscount` is optional and is rejected unless the caller is an `ADMIN` or
`MANAGER`. The quote response contains `quoteId`, `expiresAt`, `currency`,
`items` (authoritative unit price, quantity, line discounts, and line total),
`appliedPromotions`, `subtotal`, `discount`, `tax`, and `total`. A quote is valid
for five minutes unless an underlying price, promotion, or stock change makes it
stale. The client must not submit an expired quote.

```text
POST /api/v1/sales
GET  /api/v1/sales/idempotency/:key
GET  /api/v1/sales/:id
GET  /api/v1/sales?page=&pageSize=
```

Sale creation requires `Idempotency-Key: <uuid>` and a body containing
`quoteId`, `paymentMethod` (`CASH`, `CARD`, or `TRANSFER`), and the confirmed
method-specific data. MVP supports cash with optional `tenderedAmount`; the
response provides `changeAmount`. Card-terminal and transfer-reference payloads
are **Open** and return `422 PAYMENT_METHOD_NOT_CONFIGURED` until defined.

The service recalculates prices, promotions, tax, stock, and totals from the
quote and persists the sale, sale items, stock change, and inventory movements
in one transaction. A replayed key returns the original sale. On timeout or
network loss, the client queries the idempotency endpoint before it can offer a
new submission. A completed-sale DTO contains its ID, timestamp, store,
customer if present, line items, promotions, payment method, subtotal, discount,
tax, total, and change amount where applicable.

## Promotions, customers, and reporting

```text
GET   /api/v1/promotions?active=&page=&pageSize=
POST  /api/v1/promotions
PATCH /api/v1/promotions/:id
GET   /api/v1/customers?q=&page=&pageSize=
GET   /api/v1/customers/:id
GET   /api/v1/customers/:id/sales?page=&pageSize=
POST  /api/v1/customers
PATCH /api/v1/customers/:id
GET   /api/v1/reports/daily-sales?from=&to=
GET   /api/v1/reports/best-sellers?from=&to=&limit=
GET   /api/v1/reports/low-stock
```

Promotion payloads support only `FIXED_COMBO`, `MIXED_COMBO`,
`PERCENTAGE_DISCOUNT`, and `BUY_X_GET_Y`. The service validates each type's
condition/action shape, evaluates higher priority first, and returns applied
promotions in quote and sale responses. Promotions do not stack unless an
explicit `stackable: true` field is accepted; the MVP default is non-stacking.

Customer create and edit are supported by the API but are not required on Wearly
Web outside an approved checkout workflow. Customer list/detail responses expose
only name, optional phone/email, and sales-history fields needed by the UI.

The reporting MVP is limited to daily sales, best sellers, and low stock. Each
response states `storeId`, currency, time zone, and requested period. Dashboard
widgets, inventory valuation, worst sellers, and promotion-attributed revenue
remain out of scope until their metric definitions and endpoints are versioned.

## Contract verification and change control

- Wearly Services ratifies this document, then supplies an OpenAPI document and
  contract fixtures matching this version before Phase 1 implementation begins.
- Wearly Web validates representative success and error payloads with Zod and
  uses those fixtures in MSW tests.
- Additive optional fields are backward compatible. Removing or changing a
  field, enum value, error code, authentication behavior, or calculation rule
  requires `/api/v2` or an agreed migration window.
- The two teams must resolve the remaining card/transfer payloads before those
  payment controls are enabled. No client feature may guess an `Open` contract.
