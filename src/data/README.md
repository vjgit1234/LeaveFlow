# Data access layer

Prisma client, data-access functions and the outside services. The only layer that talks to the database (Constitution §9.2.4) or to an outside service.

- Application code uses `getPrisma()` from `./prisma.ts`, which creates the client on first use. `createPrismaClient()` in `./client.ts` exists for isolated test databases; do not create other clients in application code.
- `question-reader.ts` sends the text of balance questions, and nothing else about the person, to the outside AI service (`specs/004-leave-balance-questions/`, R1–R5).
- `google.ts` is the only file that talks to Google. It asks for the email address of the person signing in, and sends nothing about leave (`specs/005-sign-in/`, R1).
- Called by `src/application/`. Never imported directly by `src/app/` (presentation).
- Schema changes go through Prisma migrations (§9.2.5).
