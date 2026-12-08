// Normaliza las variables de la base de datos según el proveedor que haya creado la integración de Vercel
// (Prisma Postgres, Neon, Supabase…), con o sin prefijo personalizado (p. ej. STORAGE_DATABASE_URL),
// para que Prisma siempre encuentre DATABASE_URL y DATABASE_URL_UNPOOLED.
const isPostgres = (v) => typeof v === "string" && /^postgres(ql)?:\/\//.test(v);

function findByName(env, pattern) {
  const key = Object.keys(env).sort().find((k) => pattern.test(k) && isPostgres(env[k]));
  return key ? env[key] : undefined;
}

export function resolveDbEnv(env = process.env) {
  if (!isPostgres(env.DATABASE_URL)) {
    env.DATABASE_URL =
      findByName(env, /(^|_)DATABASE_URL$/) ??
      findByName(env, /(^|_)POSTGRES_URL$/) ??
      findByName(env, /(^|_)POSTGRES_PRISMA_URL$/) ??
      env.DATABASE_URL;
  }
  if (!isPostgres(env.DATABASE_URL_UNPOOLED)) {
    env.DATABASE_URL_UNPOOLED =
      findByName(env, /(^|_)DATABASE_URL_UNPOOLED$/) ??
      findByName(env, /(^|_)POSTGRES_URL_NON_POOLING$/) ??
      env.DATABASE_URL;
  }
  return env;
}

/** Nombres (nunca valores) de las variables que parecen de base de datos, para diagnosticar. */
export function dbVarNames(env = process.env) {
  return Object.keys(env).filter((k) => /DATABASE|POSTGRES|PRISMA|^PG/.test(k)).sort();
}
