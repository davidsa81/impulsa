// Build para Vercel: prepara la base de datos (migraciones) y compila Next.js.
import { execSync } from "node:child_process";
import { dbVarNames, resolveDbEnv } from "./db-env.mjs";

const env = resolveDbEnv({ ...process.env });
if (!/^postgres(ql)?:\/\//.test(env.DATABASE_URL ?? "")) {
  const names = dbVarNames(process.env);
  console.error("\n✖ No hay base de datos configurada.");
  console.error(`  Variables de base de datos visibles en este build: ${names.length ? names.join(", ") : "ninguna"}`);
  console.error("  En Vercel: Storage → crea una base Postgres (Prisma Postgres o Neon) y conéctala al proyecto");
  console.error("  marcando el entorno Production. Después, Redeploy.\n");
  process.exit(1);
}
for (const cmd of ["prisma generate", "prisma migrate deploy", "next build"]) {
  console.log(`\n▶ ${cmd}`);
  execSync(`npx ${cmd}`, { stdio: "inherit", env });
}
