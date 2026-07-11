# Catalog Specification

## Product list

The product list at `/catalog/products` supports search, filters, pagination,
and sorting. Filters are category, brand, active status, and low-stock status.

### Behavior

- Search matches product data according to the backend contract. The list
  exposes the current search term and a clear action.
- Filters can be combined, are visibly summarized, and can be cleared.
- Sort choice is explicit and preserved while paging.
- Search, filter, sort, and page state should be represented in the URL so the
  view is shareable and browser navigation is predictable.
- Changing search, filters, or sort resets pagination to the first page.
- Query requests are cancellable or superseded so stale results do not replace
  newer criteria.
- The table or responsive list exposes product identity, useful variant/stock
  summary, status, and an accessible route to detail. Exact columns are Open.

### States

- Initial load: list-shaped skeleton.
- No products: explain that the catalog is empty and show product creation only
  to an authorized user.
- No matches: retain criteria and offer clear filters/search.
- Error: safe message and retry while preserving criteria.

## Product detail

`/catalog/products/:id` displays name, description, category, brand, variants,
and images. It offers edit, activate/deactivate, and add-variant actions to
authorized roles.

- A missing product has a distinct not-found state.
- Product status is expressed with text as well as color.
- Activation changes require deliberate confirmation when the consequence
  could affect sale availability.
- After a successful mutation, displayed product and list caches are updated or
  invalidated consistently.
- Images include meaningful alternative text when informative; decorative
  images use empty alternative text.

## Product creation and editing

The form includes only fields supported by the product DTO. From the handoff,
the display model requires name, description, category, brand, variants, and
images, but required fields and validation constraints are Open.

- Fields have labels, inline validation, and a single primary save action.
- Save is disabled while pending and duplicate products are handled using a
  safe mapped backend error.
- Leaving a dirty form prompts before discarding changes.
- Success navigates to or refreshes the product detail according to the agreed
  API response.

## Variant management

Each variant displays and edits SKU, barcode, size, color, price, cost, and
stock. Variant identity must not be inferred from a display combination.

- SKU and barcode uniqueness are validated by the backend and surfaced at the
  relevant field.
- Money input is decimal-safe and formatted only after its value is understood.
- Stock shown on a variant is server state. Inventory changes use inventory
  workflows rather than silently editing stock through catalog forms unless the
  backend explicitly supports initial stock during creation.
- Adding or editing multiple variants preserves entered values after a
  recoverable validation error.

## Acceptance criteria

- Users can combine all declared filters, sort, page, and return to the same
  URL-backed view.
- Product detail renders every handoff field and all known variants.
- Authorized users can create/edit, change status, and add variants; others
  cannot invoke those mutations.
- Loading, empty, no-results, error, not-found, validation, and success behavior
  are covered by tests.

