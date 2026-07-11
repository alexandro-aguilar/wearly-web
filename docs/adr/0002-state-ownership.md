# 0002: State ownership

- Status: Accepted
- Date: 2026-07-11

## Context

The application combines remote business data with short-lived interaction
state. Duplicating server responses in a client store would create competing
sources of truth and make cache invalidation unreliable.

## Decision

Assign state according to its owner:

- TanStack Query owns API and other server state.
- Component state owns simple, local UI state.
- Reducers own complex local transitions when they improve clarity.
- Zustand is limited to the shopping cart, session state, UI preferences,
  selected store, and temporary checkout state.
- React context is reserved for cross-cutting dependencies or concerns, not as
  a general state store.

API response collections must not be copied into Zustand. Mutations update or
invalidate domain-owned TanStack Query caches.

## Consequences

### Positive

- Each category of state has a predictable owner.
- Server caching, retries, freshness, and invalidation remain centralized.
- Client stores stay small and focused on interaction state.

### Negative

- Features may coordinate between Query and Zustand at workflow boundaries.
- Session and selected-store changes require deliberate cache cleanup.
- Contributors must classify state before choosing an implementation.

## Alternatives considered

- Storing all state in Zustand was rejected because it would duplicate remote
  data and recreate server-cache behavior.
- Component-only state was rejected for state that must survive navigation or
  coordinate distant parts of the application.

## References

- [Frontend handoff](../../Handoff.md)
- [Foundation specification](../specs/foundation.md)

