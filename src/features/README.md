# Feature domains

Business capabilities live in this directory. Add a domain only when its first
behavior is implemented, then co-locate its API, components, hooks, schemas,
tests, and types as needed.

Planned domains are authentication, catalog, inventory, sales, promotions,
customers, and reports. Shared primitives belong in `src/shared`; routing and
application-wide providers belong in `src/routes` and `src/app`.
