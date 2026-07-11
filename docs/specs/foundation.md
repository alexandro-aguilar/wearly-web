# Foundation Specification

## Technology constraints

- React 19 with strict TypeScript and Vite.
- TanStack Router with file-based routes, loaders where useful, and protected
  routes.
- TanStack Query owns remote/server state.
- Zustand is limited to session, cart, UI preferences, selected store, and
  temporary checkout state.
- React Hook Form and Zod own form state and validation.
- Tailwind CSS v4 and ShadCN UI provide styling and base components.
- Lucide React provides labeled outline icons. TanStack Table and Recharts are
  used for tables and charts when those patterns are needed.
- No API response collection may be duplicated into a Zustand domain store.

Before adding any dependency, the implementation must confirm the repository
does not already provide the capability.

## Domain organization

Source code is organized by domain: `api`, `auth`, `catalog`, `inventory`,
`sales`, `promotions`, `customers`, `reports`, `components`, `layouts`,
`router`, `hooks`, `stores`, `lib`, and `styles`.

Each API domain should separate transport, types, queries, and mutations. API
payloads are validated at the application boundary with Zod when a shared
backend schema is unavailable. Query keys must be domain-owned and stable.

## Routes

| Route | Access | Purpose |
| --- | --- | --- |
| `/` | Public entry | Redirect based on session state; target is Open |
| `/login` | Anonymous | Sign in |
| `/dashboard` | Authenticated | Operational overview |
| `/catalog` | Authenticated | Catalog entry/redirect; target is Open |
| `/catalog/products` | Authenticated | Product list |
| `/catalog/products/new` | Authorized role; Open | Create product |
| `/catalog/products/:id` | Authenticated | Product detail |
| `/inventory` | Authenticated | Inventory overview |
| `/inventory/movements` | Authenticated | Movement history |
| `/sales` | Authenticated | POS/sales entry; exact behavior is Open |
| `/sales/:id` | Authenticated | Sale/receipt detail |
| `/promotions` | Authenticated | Promotion list |
| `/promotions/new` | Authorized role; Open | Promotion builder |
| `/customers` | Authenticated | Customer list |
| `/customers/:id` | Authenticated | Customer detail/history |
| `/reports` | Authenticated | Reports |
| `/settings` | Authenticated | Undefined in handoff; hold implementation |

## Responsive behavior

- Desktop uses a header, persistent sidebar, and main content region.
- iPad landscape is the primary target. The sidebar is visible and collapsible.
- iPad portrait uses a collapsible navigation sidebar. During checkout, the
  cart is a slide-over panel and must remain directly accessible.
- Smaller layouts are mobile-first and must retain the complete primary task;
  information may reflow but cannot become pointer-only.
- Touch controls must use large targets; 44 by 44 CSS pixels is the minimum
  acceptance target unless a larger repository token is defined.
- Layout uses the documented 4/8/12-column grids, 24px gutters and outer
  padding, and a 1200px content maximum where a full-width POS surface is not
  required.

## Visual and interaction rules

- Use design tokens only and the documented 8px spacing grid.
- Use whitespace and soft elevation before adding borders.
- Each screen has one visually primary action.
- Accent color is reserved for the primary action, active state, focus ring,
  and progress.
- UI copy is calm, clear, concise, and actionable.
- Icons support visible labels and do not replace them.
- Motion reinforces intent and uses 120ms, 180ms, or 300ms durations. Essential
  behavior cannot depend on animation or optional swipe gestures.
- Interactive components define default, hover, focus, active, disabled,
  loading, error, and success states as applicable.

## Server interactions and errors

- Lists expose an initial loading skeleton without hiding the page identity.
- Empty states explain what is empty and offer the next permitted action.
- Recoverable failures provide a concise message and retry action.
- Mutations prevent accidental duplicate submission and provide success or
  error feedback.
- User-facing errors are mapped from known error codes; raw response bodies,
  stack traces, and raw API messages are never rendered.
- Route-level failures use an error boundary. Local request failures remain
  local when the rest of the page is usable.

## Accessibility acceptance criteria

- Pages use semantic landmarks and a logical heading hierarchy.
- All functions are operable with keyboard alone and have visible focus.
- Inputs have persistent labels and inline validation associated to the field.
- Dialogs and slide-overs move focus inside, trap it while open, close with
  Escape when safe, and restore focus to their trigger.
- Status changes such as cart additions, save completion, and errors are
  announced without moving focus unexpectedly.
- Text and interactive states meet WCAG 2.2 AA contrast.
- Charts have a textual or tabular equivalent.

## Test strategy

Development follows Red, Green, Blue. Tests assert observable behavior with
Vitest, React Testing Library, and MSW. At minimum, each query-driven surface
covers loading, success, empty, and error/retry behavior. Mutations cover
success, validation failure, API failure, pending state, and permissions.
Critical POS flows also cover keyboard and touch-equivalent operation.

