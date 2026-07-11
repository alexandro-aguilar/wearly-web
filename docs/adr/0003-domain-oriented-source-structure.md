# 0003: Domain-oriented source structure

- Status: Accepted
- Date: 2026-07-11

## Context

Wearly contains distinct catalog, inventory, sales, promotions, customer, and
reporting capabilities. Organizing primarily by technical file type would
spread a feature across unrelated directories and make ownership unclear.

## Decision

Organize feature code by business domain. Each domain co-locates its API,
components, hooks, schemas, tests, and types as needed. Shared code belongs in
explicit shared areas only after more than one domain has a demonstrated need.

Within an API domain, separate transport functions, types, query definitions,
and mutation definitions. Query keys are stable and owned by their domain.
Routes and application-level providers remain in dedicated application/router
areas.

## Consequences

### Positive

- A feature's behavior and tests are discoverable together.
- Domain boundaries clarify ownership and reduce accidental coupling.
- Features can evolve with fewer cross-repository edits.

### Negative

- Similar code may exist briefly before a shared abstraction is justified.
- Cross-domain workflows require explicit dependencies.
- Teams must resist moving domain-specific code into generic shared folders.

## Alternatives considered

- A global split into components, hooks, services, and tests was rejected
  because changes to one feature would be scattered across the repository.

## References

- [Repository engineering standards](../../AGENTS.md)
- [Foundation specification](../specs/foundation.md)

