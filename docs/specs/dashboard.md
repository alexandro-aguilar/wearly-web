# Dashboard Specification

## Purpose

The dashboard gives an authenticated store user a concise operational overview
for the selected store. It is informational; domain actions belong in their
respective modules.

## Content

- Sales today, this week, and this month.
- Low-stock and out-of-stock products.
- Best-selling and worst-selling products.
- Active promotions and promotions ending soon.

Time ranges, ranking limits, comparison periods, and currency/time-zone rules
are backend contract decisions listed as Open.

## Behavior

- Widgets load independently when their data sources are independent, so one
  failed widget does not replace the whole dashboard.
- Every widget has loading, populated, empty, and error/retry states.
- Monetary values use the selected store's currency and locale.
- Dates use the selected store's time zone once that contract is defined.
- A widget may link to its full module, but the dashboard has no competing
  primary actions.
- Sales charts or visual trends must include equivalent readable values.

## Acceptance criteria

- The selected store's metrics are displayed and update when store selection
  changes.
- Zero is displayed as valid data, not as an empty state.
- Missing data is distinguishable from zero.
- A widget failure leaves successful widgets usable and offers retry.
- Content reflows without horizontal page scrolling on iPad portrait.

