function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Falta la variable de entorno ${name}`);
  return value;
}

export const env = {
  appUrl: () =>
    process.env.APP_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000"),
  authSecret: () => required("AUTH_SECRET"),
  encryptionKey: () => required("ENCRYPTION_KEY"),
  cronSecret: () => process.env.CRON_SECRET,
  metaAppId: () => process.env.META_APP_ID,
  metaAppSecret: () => process.env.META_APP_SECRET,
  metaVerifyToken: () => process.env.META_WEBHOOK_VERIFY_TOKEN,
  metaEnabled: () => Boolean(process.env.META_APP_ID && process.env.META_APP_SECRET),
};
