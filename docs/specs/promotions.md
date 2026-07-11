# Promotions Specification

## Scope

The module lists promotions and provides a visual builder at `/promotions/new`.
The backend owns eligibility, conflict resolution, application, and pricing.

Supported promotion types:

- Fixed combo, such as two shirts for a fixed price.
- Mixed combo, such as a shirt plus pants for a fixed price.
- Percentage discount, such as a percentage off jackets.
- Buy X Get Y, including a discounted reward item.

## Promotion list

- Displays enough information to identify name, type, active status, effective
  dates, and priority. Final columns and available row actions are Open.
- Active and ending-soon states come from backend semantics; the frontend does
  not independently define their date boundary.
- Supports loading, empty, error/retry, and populated states.
- Create promotion is the primary action for an authorized role.

## Visual builder

The builder captures name, description, type, conditions, actions, start date,
end date, priority, and active status.

- Selecting a type reveals only the condition and action controls valid for
  that type.
- Controls use domain language and a readable rule summary; raw JSON is not the
  primary authoring experience.
- The summary updates as valid inputs change and remains understandable to a
  non-technical store owner.
- Changing type must not silently preserve incompatible hidden rules. The user
  is warned before incompatible entered data is discarded.
- Start/end inputs are labeled with the applicable store time zone. End cannot
  precede start.
- Priority meaning, valid ranges, product/category selectors, stacking rules,
  and all type-specific schemas are Open backend contracts.
- Submission uses the backend DTO as the authority. Business-rule failures are
  mapped to the relevant step/field where possible.
- Dirty-form navigation requires discard confirmation.

## Accessibility

- The builder is usable in logical keyboard order without drag-and-drop.
- Reordering, if supported, has button/keyboard controls and announces changes.
- Rule summaries are text, not visual connectors alone.
- Validation identifies the field, the problem, and the corrective action.

## Acceptance criteria

- A user can select each declared type and see its valid rule shape.
- Required general and type-specific values are validated before submission.
- Date and incompatible-type transitions are handled without silent data loss.
- A valid DTO can be submitted once; pending and backend-error states are safe.
- The module never executes or predicts promotion eligibility locally.

