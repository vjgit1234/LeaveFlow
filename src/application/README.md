# Application layer

Use cases and server actions that orchestrate domain rules and data access.

- Enforce authorization server-side and validate inputs here, at the application boundary (§9.2.7–8).
- Calls `src/domain/` for business rules and `src/data/` for persistence.
- Called by `src/app/` (presentation).
