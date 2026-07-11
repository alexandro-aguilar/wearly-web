# Wearly Web Implementation Plan

## Objective

Deliver the MVP described in `docs/specs/` as a touch-first retail application
for iPad Safari, supported desktop browsers, and keyboard users. The critical
outcome is a reliable checkout flow that a prepared cashier can complete in
under 15 seconds under the agreed test conditions.

This plan sequences work; specifications define behavior, design documents
define presentation, and ADRs define accepted architecture.

## Current baseline

The repository currently provides:

- React, strict TypeScript, Vite, and Tailwind CSS v4.
- TanStack Router file-based routes and TanStack Query providers.
- Vitest, React Testing Library, MSW, ESLint, and Prettier.
- An accessible responsive shell scaffold and placeholder feature routes.
- Semantic design-token names with temporary system values.

Authentication, API integration, domain behavior, and production design-token
values are not implemented.

## Delivery principles

Every vertical slice follows Red, Green, Blue:

1. Write an observable failing test, including MSW contracts where applicable.
2. Implement the smallest behavior that passes.
3. Refactor while tests remain green.
4. Run test, typecheck, lint, format check, and build before merging.

Each slice must include relevant loading, populated, empty, error/retry,
permission, keyboard, and responsive states. API payloads are validated at the
boundary. Server data stays in TanStack Query; temporary workflow state uses
Zustand only where ADR 0002 permits it.

## Phase 0: Resolve foundation contracts

### Inputs required

- Confirm Cognito flow, MFA/recovery scope, token handling, refresh, and logout.
- Define role permissions for `ADMIN`, `MANAGER`, and `CASHIER`.
- Define API base URLs, authentication headers, error envelope, pagination,
  idempotency, cancellation, and retry behavior.
- Supply DTOs or shared schemas for authentication, store context, catalog,
  inventory, pricing, sales, promotions, customers, dashboard, and reports.
- Confirm locale, currency, store time zone, and business-day rules.
- Approve concrete design-token values and supported browser/iPadOS versions.
- Decide `/`, `/catalog`, and `/sales` route behavior.

### Deliverables

- Versioned [API v1 contract](specs/api-v1-contract.md) agreed with Wearly
  Services, including contract fixtures for MSW.
- Environment schema and documented `.env.example`.
- Shared HTTP client with request cancellation and safe error normalization.
- Domain query-key conventions and cache defaults.
- MSW server setup with reusable contract fixtures.
- Final design tokens and responsive breakpoints.
- ADRs for any new significant decision.

### Exit criteria

- Invalid environment and API payloads fail safely.
- A representative query has tested loading, success, invalid-response, and
  retry behavior.
- No unresolved foundation question is silently encoded as application logic.

## Phase 1: Authentication and application shell

### Slices

1. Session resolution and public/protected route boundaries.
2. Login validation, pending state, safe errors, and retained destination.
3. Silent refresh and expired-session recovery.
4. Logout with required Query cache and temporary-state cleanup.
5. Role-based route/action visibility and forbidden-route behavior.
6. Selected-store context and store-change cleanup rules.
7. Responsive sidebar, iPad portrait overlay, skip link, focus management, and
   current-route indication.

### Exit criteria

- Anonymous users never see protected content during session resolution.
- Login, refresh, logout, retained destination, and each role are covered by
  integration tests.
- The shell works by touch and keyboard in iPad portrait and landscape.
- Tokens and sensitive session data are never logged or rendered in errors.

## Phase 2: Catalog

### Slices

1. Product-list query with URL-backed search, filters, sorting, and pagination.
2. Loading skeleton, empty catalog, no matches, and recoverable error states.
3. Product detail, variant display, image accessibility, and not-found state.
4. Product create/edit form using React Hook Form and Zod.
5. Variant add/edit with SKU/barcode conflict mapping and decimal-safe money.
6. Authorized activation/deactivation and cache invalidation.

### Exit criteria

- Combined criteria survive navigation and stale results cannot replace newer
  searches.
- Product and variant mutations preserve user input after recoverable errors.
- All role restrictions and specification acceptance criteria have tests.

## Phase 3: Inventory

### Slices

1. Variant-level inventory overview with backend-defined stock statuses.
2. Inventory movement history with safe unknown-type fallback.
3. Authorized manual adjustment with confirmation and duplicate protection.
4. Concurrent-change conflict recovery and coordinated cache refresh.

### Exit criteria

- Stock state is understandable without color.
- Movement direction, previous stock, and resulting stock are unambiguous.
- Cashiers cannot access adjustment behavior; managers and admins follow the
  confirmed permission matrix.
- Success, API failure, validation failure, and concurrency conflict pass.

## Phase 4: Point of sale and checkout

Build this phase as small end-to-end vertical slices because it is the primary
product workflow.

### Slices

1. Product discovery by name, SKU, barcode, and category.
2. Store-scoped Zustand cart with add, merge, quantity, remove, and clear.
3. Backend repricing after every commercial cart change.
4. Promotion, savings, tax, discount, and total presentation.
5. Authorized manual discount flow.
6. Responsive product/cart layout and iPad portrait cart slide-over.
7. Cash payment and idempotent sale creation.
8. Card and transfer flows after method-specific contracts are confirmed.
9. Unknown-outcome resolution without blind resubmission.
10. Receipt, sale detail, and clearing only the successfully completed cart.

### Exit criteria

- The frontend never calculates authoritative promotion or pricing outcomes.
- Stale or pending pricing cannot be submitted.
- Duplicate activation creates no more than one sale.
- Cart contents survive recoverable failures and store changes require an
  explicit discard decision.
- A representative dataset meets the agreed under-15-second test protocol on
  supported iPad hardware and network conditions.

## Phase 5: Promotions

### Slices

1. Promotion list with active/ending states and permission-aware create action.
2. Shared general fields and type selection.
3. Fixed combo and mixed combo rule forms.
4. Percentage-discount and Buy X Get Y rule forms.
5. Accessible textual rule summary.
6. Incompatible-type change confirmation and dirty-navigation protection.
7. DTO submission with mapped field and business-rule errors.

### Exit criteria

- Each supported type produces only a backend-valid rule shape.
- The builder is fully usable without drag-and-drop.
- No hidden incompatible rule survives a type change.
- The client does not predict promotion eligibility or stacking.

## Phase 6: Customers

### Slices

1. Customer list and search with empty/no-match distinction.
2. Customer detail with safe optional-data handling.
3. Purchase history and permitted navigation to sale detail.
4. Privacy review for logs, errors, fixtures, and rendered data.

### Exit criteria

- Search and not-found behavior pass integration tests.
- Personal data does not appear in unsafe logs or raw error messages.
- Customer create/edit remains excluded unless product scope changes.

## Phase 7: Dashboard and reports

### Slices

1. Independently loading dashboard widgets.
2. Sales, inventory, product, and promotion report groups.
3. Date/store/currency context and backend-aggregated metrics.
4. Accessible chart equivalents using tables or readable values.
5. Local widget/report error recovery without replacing usable content.

### Exit criteria

- Zero, missing data, valid empty periods, and failures are distinguishable.
- Every chart has an equivalent non-visual representation.
- Store, period, units, currency, and time zone follow confirmed contracts.

## Phase 8: Production readiness

### Workstreams

- Run automated accessibility checks and manual keyboard/screen-reader reviews.
- Test iPad Safari portrait/landscape and supported desktop browser matrix.
- Measure checkout performance and optimize only verified bottlenecks.
- Add route-level and local error monitoring with privacy-safe metadata.
- Review bundle composition and lazy-load large routes/components as justified.
- Exercise session expiry, slow network, offline interruption, concurrent stock,
  pricing failure, and unknown sale outcome scenarios.
- Document deployment environments, rollback, cache policy, and release checks.

### Release gate

- All feature acceptance criteria pass.
- `npm test`, `npm run typecheck`, `npm run lint`, `npm run format:check`, and
  `npm run build` pass in CI.
- No critical or high accessibility, security, or data-integrity issues remain.
- Product signs off on iPad checkout timing and primary workflows.

## Cross-cutting test layers

| Layer | Purpose | Examples |
| --- | --- | --- |
| Unit | Pure domain/UI transformations | Error mapping, formatting, cart reducer |
| Component | Accessible observable states | Forms, dialogs, empty/error states |
| Integration | Route, Query, store, and API coordination | Login, product search, repricing |
| End-to-end | Critical browser workflows | Checkout, session expiry, adjustment |
| Manual | Device and assistive-technology behavior | iPad touch, keyboard, screen reader |

Tests must use deterministic fixtures, avoid implementation-detail assertions,
and verify that raw backend errors never reach users.

## Dependency and blocker policy

- A phase may begin with UI and MSW contract tests when its API contract is
  approved but the backend is not deployed.
- Work must stop at a contract boundary when implementing it would require
  guessing a business rule, security behavior, or data shape.
- Blockers are recorded in `docs/specs/open-questions.md` with an owner and
  target resolution date in project tracking.
- Settings, loyalty, receipt printing/sharing, and other Future items do not
  enter MVP work without an explicit scope change.

## Recommended pull-request boundaries

Keep pull requests to one observable vertical slice. Each pull request includes:

- Problem and linked specification criteria.
- Decision or contract used.
- Tests added in the Red phase.
- Solution and important accessibility behavior.
- Validation evidence and screenshots for UI changes.
- Risks, known limitations, and follow-up work.
