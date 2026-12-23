# Domain layer

Business rules: leave policies, validation rules, calculations, state transitions.

- Plain TypeScript, framework-independent: no imports from Next.js, React, Prisma, or `src/data/`.
- Every rule here must trace to an approved specification and have unit tests (Principle VI).
- Business rules live here only, never in UI components (§9.2.3).
