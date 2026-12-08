"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireBrand, requireUser } from "@/lib/auth";
import { decrypt, encrypt } from "@/lib/crypto";
import { subscribePage, type MetaPage } from "@/lib/meta";
import { plan } from "@/lib/plans";

type StoredPage = MetaPage & { demo?: boolean };

const IMPORT_TTL_MS = 60 * 60 * 1000;

/** Modo demo: simula que la cuenta de Facebook administra varias páginas. */
export async function connectDemo() {
  const user = await requireUser();
  const pages: StoredPage[] = [
    { id: "demo_page_1", name: "Café Lunar", access_token: "demo", followers_count: 3210, demo: true, instagram_business_account: { id: "demo_ig_1", username: "cafe.lunar", followers_count: 12480 } },
    { id: "demo_page_2", name: "Panadería Flor", access_token: "demo", followers_count: 1840, demo: true, instagram_business_account: { id: "demo_ig_2", username: "panaderia.flor", followers_count: 6300 } },
    { id: "demo_page_3", name: "Taller de Cerámica Alba", access_token: "demo", followers_count: 950, demo: true },
  ];
  await db.metaImport.deleteMany({ where: { userId: user.id } });
  const pending = await db.metaImport.create({ data: { userId: user.id, pagesEnc: encrypt(JSON.stringify(pages)) } });
  redirect(`/app/cuentas/importar?id=${pending.id}`);
}

export async function loadImport(id: string) {
  const user = await requireUser();
  const pending = await db.metaImport.findFirst({ where: { id, userId: user.id } });
  if (!pending || Date.now() - pending.createdAt.getTime() > IMPORT_TTL_MS) return null;
  return JSON.parse(decrypt(pending.pagesEnc)) as StoredPage[];
}

/** Importa las páginas elegidas. Cada una va a la marca indicada o a una marca nueva. */
export async function importPages(formData: FormData) {
  const user = await requireUser();
  const id = String(formData.get("importId"));
  const pages = await loadImport(id);
  if (!pages) redirect("/app/cuentas?error=importacion_caducada");

  const limits = plan(user.plan);
  const brands = await db.brand.findMany({ where: { userId: user.id } });
  let brandCount = brands.length;
  let accountCount = await db.socialAccount.count({ where: { brand: { userId: user.id } } });
  const skipped: string[] = [];
  let firstBrandId: string | null = null;

  for (const page of pages) {
    const target = String(formData.get(`brand_${page.id}`) ?? "skip");
    if (target === "skip") continue;

    let brandId = brands.find((b) => b.id === target)?.id;
    if (target === "new") {
      if (brandCount >= limits.maxBrands) { skipped.push(`${page.name} (límite de marcas del plan)`); continue; }
      const created = await db.brand.create({ data: { userId: user.id, name: page.name, niche: "", kind: "negocio" } });
      brandId = created.id;
      brandCount++;
    }
    if (!brandId) continue;
    firstBrandId ??= brandId;

    const candidates = [
      { platform: "facebook", externalId: page.id, username: page.name, avatarUrl: page.picture?.data?.url, followers: page.followers_count ?? 0 },
      ...(page.instagram_business_account
        ? [{ platform: "instagram", externalId: page.instagram_business_account.id, username: `@${page.instagram_business_account.username}`, avatarUrl: page.instagram_business_account.profile_picture_url, followers: page.instagram_business_account.followers_count ?? 0 }]
        : []),
    ];
    for (const c of candidates) {
      const key = { platform_externalId_brandId: { platform: c.platform, externalId: c.externalId, brandId } };
      const existing = await db.socialAccount.findUnique({ where: key });
      if (!existing && accountCount >= limits.maxAccounts) { skipped.push(`${c.username} (límite de cuentas del plan)`); continue; }
      const data = { username: c.username, avatarUrl: c.avatarUrl, followers: c.followers, pageId: page.id, demo: Boolean(page.demo), accessTokenEnc: page.demo ? null : encrypt(page.access_token) };
      await db.socialAccount.upsert({ where: key, create: { ...data, platform: c.platform, externalId: c.externalId, brandId }, update: data });
      if (!existing) {
        accountCount++;
        const account = await db.socialAccount.findUniqueOrThrow({ where: key });
        // Las cuentas demo arrancan con 30 días de historial inventado para que la analítica tenga datos.
        const days = page.demo ? 30 : 0;
        await db.followerSnapshot.createMany({
          data: Array.from({ length: days + 1 }, (_, i) => ({
            accountId: account.id,
            followers: Math.round(c.followers * (1 - (days - i) * 0.004)),
            takenAt: new Date(Date.now() - (days - i) * 86400000),
          })),
        });
      }
    }
    if (!page.demo) await subscribePage(page.id, page.access_token).catch((e) => console.error("subscribed_apps:", e));
  }

  await db.metaImport.delete({ where: { id } });
  if (firstBrandId) await db.user.update({ where: { id: user.id }, data: { activeBrandId: firstBrandId } });
  redirect(`/app/cuentas${skipped.length ? `?aviso=${encodeURIComponent(`No se importaron: ${skipped.join(", ")}`)}` : "?ok=1"}`);
}

export async function setActiveBrand(formData: FormData) {
  const user = await requireUser();
  const brandId = String(formData.get("brandId"));
  const brand = await db.brand.findFirst({ where: { id: brandId, userId: user.id } });
  if (brand) await db.user.update({ where: { id: user.id }, data: { activeBrandId: brand.id } });
  revalidatePath("/app", "layout");
}

export async function disconnectAccount(formData: FormData) {
  const { brand } = await requireBrand();
  await db.socialAccount.deleteMany({ where: { id: String(formData.get("accountId")), brandId: brand.id } });
  revalidatePath("/app/cuentas");
}

export async function updateBrand(formData: FormData) {
  const { brand } = await requireBrand();
  await db.brand.update({
    where: { id: brand.id },
    data: {
      niche: String(formData.get("niche") ?? "").slice(0, 120),
      description: String(formData.get("description") ?? "").slice(0, 600),
    },
  });
  revalidatePath("/app/cuentas");
}
