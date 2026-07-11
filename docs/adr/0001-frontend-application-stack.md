# 0001: Frontend application stack

- Status: Accepted
- Date: 2026-07-11

## Context

Wearly Web is a touch-first retail application whose primary target is iPad
Safari, with Chrome, Edge, and macOS Safari also supported. The application
needs type-safe routing, forms, server-state handling, accessible components,
and fast local development.

## Decision

Build the frontend with React 19, strict TypeScript, and Vite. Use:

- TanStack Router with file-based routes.
- TanStack Query for server state.
- React Hook Form and Zod for forms and validation.
- Tailwind CSS v4 and ShadCN UI for styling and base components.
- Lucide React for icons, TanStack Table for data tables, and Recharts for
  charts when those capabilities are required.
- Vitest, React Testing Library, and MSW for behavior-focused tests.

New libraries must be justified against capabilities already present in this
stack.

## Consequences

### Positive

- The stack provides strict types from application boundaries through UI code.
- Routing, remote data, and form concerns have explicit owners.
- Vite supports a fast development and test loop.

### Negative

- Contributors must understand several focused libraries.
- Upgrades across the React and TanStack ecosystems require compatibility
  validation.
- ShadCN components are repository-owned code and require local maintenance.

## Alternatives considered

- React Router was not selected because the product handoff explicitly requires
  TanStack Router and file-based routing.
- A custom component system was not selected because ShadCN UI supplies an
  accessible starting point while remaining locally customizable.

## References

- [Frontend handoff](../../Handoff.md)
- [Foundation specification](../specs/foundation.md)

