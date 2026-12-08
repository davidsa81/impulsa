// Build para Vercel: prepara la base de datos (migraciones) y compila Next.js.
import { execSync } from "node:child_process";
import { resolveDbEnv } from "./db-env.mjs";

const env = resolveDbEnv({ ...process.env });
if (!env.DATABASE_URL) {
  console.error("\n✖ No hay base de datos configurada.\n  En Vercel: Storage → crea una base Postgres (Prisma Postgres o Neon) y conéctala al proyecto. Después, Redeploy.\n");
  process.exit(1);
}
for (const cmd of ["prisma generate", "prisma migrate deploy", "next build"]) {
  console.log(`\n▶ ${cmd}`);
  execSync(`npx ${cmd}`, { stdio: "inherit", env });
}
