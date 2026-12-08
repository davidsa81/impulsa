# Impulsa · MVP

App para ganar seguidores reales en redes sociales: ideas de contenido con IA, publicación automática a la mejor hora, comentario → DM automático y analítica. Multi-marca: una cuenta de Facebook puede importar **todas las páginas que administra** (con su Instagram profesional) y repartirlas entre marcas.

Stack: Next.js 15 (App Router, server actions) · Prisma + Postgres · Tailwind 4 · API de Claude · Graph API de Meta.

## Arrancar en local

```bash
npm install
cp .env.example .env    # pon tu Postgres y rellena AUTH_SECRET, ENCRYPTION_KEY y CRON_SECRET (openssl rand -base64 32)
npx prisma migrate deploy
npm run dev
```

Abre http://localhost:3000. Sin claves de Meta ni de Claude la app funciona en **modo demo**:
- «Conectar (modo demo)» simula una cuenta de Facebook con 3 páginas.
- El generador de ideas devuelve ideas de ejemplo.
- En DMs hay un simulador de comentarios.
- En desarrollo se puede cambiar de plan sin pagar (en producción, solo con `BILLING_TEST_MODE=1`).

## Activar la IA (Claude)

Pon `ANTHROPIC_API_KEY` en `.env` (se crea en https://platform.claude.com). El generador usa `claude-opus-5-5` con salida estructurada y el respaldo automático de modelo (`fallbacks: "default"`) si un modelo rechaza la petición.

## Conectar Meta (Facebook + Instagram) de verdad

1. Crea una app en https://developers.facebook.com (tipo *Business*) y añade los productos **Facebook Login for Business**, **Instagram** (API con inicio de sesión de Facebook) y **Webhooks**.
2. URL de redirección OAuth válida: `https://TU_DOMINIO/api/meta/callback`.
3. Webhooks:
   - URL `https://TU_DOMINIO/api/webhooks/meta` y el token que pongas en `META_WEBHOOK_VERIFY_TOKEN`.
   - Suscribe el objeto **Instagram → comments** y el objeto **Page → feed**.
4. Copia el App ID y el App Secret en `META_APP_ID` y `META_APP_SECRET`.
5. Mientras la app esté en modo desarrollo, solo funciona con los usuarios añadidos como testers. Para abrirla al público hay que pasar la **revisión de la app** de Meta con estos permisos:
   - `pages_show_list`, `pages_read_engagement`, `pages_manage_posts`, `pages_manage_metadata`, `pages_messaging`
   - `instagram_basic`, `instagram_content_publish`, `instagram_manage_comments`, `instagram_manage_messages`, `instagram_manage_insights`
   - `read_insights`, `business_management`

Limitaciones de Meta a tener en cuenta:
- Solo se gestionan **páginas** y cuentas de Instagram **profesionales** vinculadas a una página. El perfil personal de Facebook no se puede gestionar.
- Instagram exige imagen (URL pública) para publicar.
- El DM privado solo se puede enviar una vez por comentario y en los 7 días siguientes.

## Publicar en Vercel

1. En https://vercel.com: **Add New → Project** e importa el repositorio `impulsa` de GitHub.
2. Antes de desplegar, en **Environment Variables** añade:
   - `AUTH_SECRET`, `ENCRYPTION_KEY`, `CRON_SECRET`: textos largos aleatorios (`openssl rand -base64 32`).
   - `BILLING_TEST_MODE` = `1` (opcional, para probar los planes sin pagar).
   - Más adelante, `ANTHROPIC_API_KEY` y las de Meta.
3. Pulsa **Deploy**. El primer despliegue fallará porque aún no hay base de datos; es normal.
4. En el proyecto: **Storage → Create Database → Prisma Postgres** (o Neon) y conéctala al proyecto. Sirven tanto `DATABASE_URL` como `POSTGRES_URL`; `scripts/db-env.mjs` adapta los nombres.
5. **Deployments → ⋯ → Redeploy**. En cada despliegue se aplican solas las migraciones (`prisma migrate deploy`).

No cambies `ENCRYPTION_KEY` después: los tokens de las redes guardados se volverían ilegibles.

## Tareas programadas

`/api/cron` publica los posts cuya hora ha llegado y `/api/cron?task=snapshot` guarda la foto diaria de seguidores. Se llaman con la cabecera `Authorization: Bearer $CRON_SECRET`; Vercel la añade sola en sus cron.

El plan gratuito de Vercel solo permite cron **diarios**, así que `vercel.json` publica una vez al día (7:00 UTC). Para publicar a la hora exacta, crea una tarea gratuita en https://cron-job.org:
- URL: `https://TU_DOMINIO/api/cron`, cada 5 minutos.
- Cabecera `Authorization: Bearer TU_CRON_SECRET`.

## Estructura

- `src/lib/ai.ts`: generador de ideas con Claude.
- `src/lib/meta.ts`: cliente de la Graph API (OAuth, publicar, responder, DMs, firma de webhooks).
- `src/lib/publisher.ts`: publicación de posts programados y fotos diarias de seguidores.
- `src/lib/automations.ts`: comentario → respuesta pública + DM.
- `src/lib/plans.ts`: límites de cada plan.
- `src/app/app/*`: pantallas (Inicio, Piloto, DMs, Analítica, Cuentas, Planes).

## Pendiente (siguientes fases)

- Cobro con Stripe.
- Subida de imágenes (S3/R2) en vez de URL.
- Sección Descubrir y Collabs.
- Respuestas con IA.
- TikTok, LinkedIn y YouTube.
- Equipo y aprobación de clientes para agencias.
