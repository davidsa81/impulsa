// Normaliza las variables de la base de datos según el proveedor que haya creado la integración de Vercel
// (Prisma Postgres, Neon, Supabase…), para que Prisma siempre encuentre DATABASE_URL y DATABASE_URL_UNPOOLED.
export function resolveDbEnv(env = process.env) {
  env.DATABASE_URL ??= env.POSTGRES_URL ?? env.POSTGRES_PRISMA_URL;
  env.DATABASE_URL_UNPOOLED ??= env.POSTGRES_URL_NON_POOLING ?? env.DATABASE_URL;
  return env;
}
