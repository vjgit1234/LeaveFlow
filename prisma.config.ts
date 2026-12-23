import { existsSync } from "node:fs";
import { defineConfig } from "prisma/config";

// Load .env for the Prisma CLI without adding a dotenv dependency (Node >= 20.12).
if (existsSync(".env")) {
  process.loadEnvFile(".env");
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: process.env["DATABASE_URL"],
  },
});
