# Data access layer

Prisma client and data-access functions. The only layer that talks to the database (Constitution §9.2.4).

- Application code uses `getPrisma()` from `./prisma.ts`, which creates the client on first use. `createPrismaClient()` in `./client.ts` exists for isolated test databases; do not create other clients in application code.
- Called by `src/application/`. Never imported directly by `src/app/` (presentation).
- Schema changes go through Prisma migrations (§9.2.5).
