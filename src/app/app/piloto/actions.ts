"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireBrand } from "@/lib/auth";
import { generateIdeas } from "@/lib/ai";
import { plan } from "@/lib/plans";
import { nextSlot } from "@/lib/time";
import { publishPost } from "@/lib/publisher";

export async function toggleAutopilot() {
  const { brand } = await requireBrand();
  await db.brand.update({ where: { id: brand.id }, data: { autopilotOn: !brand.autopilotOn } });
  revalidatePath("/app", "layout");
}

export async function setPostsPerWeek(formData: FormData) {
  const { brand } = await requireBrand();
  const n = Number(formData.get("n"));
  if ([1, 3, 5, 7].includes(n)) await db.brand.update({ where: { id: brand.id }, data: { postsPerWeek: n } });
  revalidatePath("/app/piloto");
}

export async function createIdeas() {
  const { user, brand } = await requireBrand();
  const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  const used = await db.idea.count({ where: { brand: { userId: user.id }, createdAt: { gte: monthStart } } });
  const remaining = plan(user.plan).ideasPerMonth - used;
  if (remaining <= 0) redirect(`/app/piloto?aviso=${encodeURIComponent("Has usado todas las ideas de tu plan este mes. Mejora a Pro para tener ideas ilimitadas.")}`);

  const recent = await db.idea.findMany({ where: { brandId: brand.id }, orderBy: { createdAt: "desc" }, take: 15, select: { title: true } });
  const result = await generateIdeas(brand, Math.min(brand.postsPerWeek, remaining), recent.map((r) => r.title));

  for (const idea of result.ideas) {
    await db.idea.create({
      data: {
        brandId: brand.id,
        format: idea.format,
        title: idea.title,
        hook: idea.hook,
        caption: idea.caption,
        hashtags: idea.hashtags.map((h) => h.replace(/^#/, "")).join(" "),
        platforms: idea.platforms.join(","),
        suggestedDay: Math.min(6, Math.max(0, idea.suggestedDay)),
        suggestedTime: /^\d{1,2}:\d{2}$/.test(idea.suggestedTime) ? idea.suggestedTime : "19:00",
        why: idea.why,
      },
    });
  }
  redirect(result.notice ? `/app/piloto?aviso=${encodeURIComponent(result.notice)}` : "/app/piloto");
}

/** Aprueba una idea: la convierte en publicación programada en su hueco sugerido. */
export async function approveIdea(formData: FormData) {
  const { brand } = await requireBrand();
  const idea = await db.idea.findFirst({ where: { id: String(formData.get("ideaId")), brandId: brand.id, status: "pending" } });
  if (!idea) return;
  const caption = String(formData.get("caption") || idea.caption);
  const mediaUrl = String(formData.get("mediaUrl") ?? "").trim() || null;
  if (mediaUrl && !/^https:\/\//.test(mediaUrl)) redirect(`/app/piloto?aviso=${encodeURIComponent("La imagen debe ser una URL pública que empiece por https://")}`);

  const tags = idea.hashtags.split(" ").filter(Boolean).map((t) => `#${t}`).join(" ");
  const accounts = await db.socialAccount.findMany({ where: { brandId: brand.id }, select: { platform: true } });
  const connected = new Set(accounts.map((a) => a.platform));
  const platforms = idea.platforms.split(",").filter((p) => connected.has(p));
  if (platforms.length === 0) redirect(`/app/piloto?aviso=${encodeURIComponent("Conecta primero la red de esta idea en Cuentas.")}`);

  await db.$transaction([
    db.post.create({
      data: {
        brandId: brand.id,
        ideaId: idea.id,
        caption: tags ? `${caption}\n\n${tags}` : caption,
        mediaUrl,
        platforms: platforms.join(","),
        scheduledAt: nextSlot(idea.suggestedDay, idea.suggestedTime, brand.timezone),
      },
    }),
    db.idea.update({ where: { id: idea.id }, data: { status: "approved" } }),
  ]);
  revalidatePath("/app/piloto");
}

export async function discardIdea(formData: FormData) {
  const { brand } = await requireBrand();
  await db.idea.updateMany({ where: { id: String(formData.get("ideaId")), brandId: brand.id }, data: { status: "discarded" } });
  revalidatePath("/app/piloto");
}

export async function publishNow(formData: FormData) {
  const { brand } = await requireBrand();
  const post = await db.post.findFirst({ where: { id: String(formData.get("postId")), brandId: brand.id, status: { in: ["scheduled", "failed"] } } });
  if (post) await publishPost(post);
  revalidatePath("/app/piloto");
}

export async function cancelPost(formData: FormData) {
  const { brand } = await requireBrand();
  await db.post.deleteMany({ where: { id: String(formData.get("postId")), brandId: brand.id, status: "scheduled" } });
  revalidatePath("/app/piloto");
}
