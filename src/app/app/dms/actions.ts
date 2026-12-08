"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireBrand } from "@/lib/auth";
import { plan } from "@/lib/plans";
import { handleComment } from "@/lib/automations";

const AutomationSchema = z.object({
  name: z.string().trim().min(2, "Ponle un nombre"),
  keyword: z.string().trim().min(2, "La palabra clave necesita 2 letras o más").max(30).regex(/^\S+$/, "La palabra clave debe ser una sola palabra"),
  publicReply: z.string().trim().min(2, "Escribe la respuesta pública").max(300),
  dmMessage: z.string().trim().min(2, "Escribe el mensaje privado").max(900),
  dmLink: z.union([z.literal(""), z.string().url("El enlace no es válido")]),
});

export async function createAutomation(formData: FormData) {
  const { user, brand } = await requireBrand();
  const parsed = AutomationSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) redirect(`/app/dms?aviso=${encodeURIComponent(parsed.error.issues[0].message)}`);
  const count = await db.automation.count({ where: { brand: { userId: user.id } } });
  if (count >= plan(user.plan).automations) redirect(`/app/dms?aviso=${encodeURIComponent("Tu plan no permite más automatizaciones. Mejora a Pro.")}`);
  const { dmLink, keyword, ...rest } = parsed.data;
  await db.automation.create({ data: { ...rest, keyword: keyword.toUpperCase(), dmLink: dmLink || null, brandId: brand.id } });
  revalidatePath("/app/dms");
}

export async function toggleAutomation(formData: FormData) {
  const { brand } = await requireBrand();
  const a = await db.automation.findFirst({ where: { id: String(formData.get("id")), brandId: brand.id } });
  if (a) await db.automation.update({ where: { id: a.id }, data: { active: !a.active } });
  revalidatePath("/app/dms");
}

export async function deleteAutomation(formData: FormData) {
  const { brand } = await requireBrand();
  await db.automation.deleteMany({ where: { id: String(formData.get("id")), brandId: brand.id } });
  revalidatePath("/app/dms");
}

/** Simulador: procesa un comentario de prueba en una cuenta demo, como si llegara de Meta. */
export async function simulateComment(formData: FormData) {
  const { brand } = await requireBrand();
  const account = await db.socialAccount.findFirst({ where: { id: String(formData.get("accountId")), brandId: brand.id, demo: true } });
  if (!account) redirect(`/app/dms?aviso=${encodeURIComponent("El simulador solo funciona con cuentas demo.")}`);
  const result = await handleComment({
    platform: account.platform as "instagram" | "facebook",
    accountExternalId: account.externalId,
    commentId: `sim_${randomUUID()}`,
    text: String(formData.get("text") ?? ""),
    fromUsername: String(formData.get("username") || "usuario_prueba"),
  }, account.id);
  const msg = result === "sent" ? "Comentario detectado: respuesta y DM enviados (simulados)." : result === "ignored" ? "El comentario no contiene ninguna palabra clave activa." : "Fallo al enviar el DM.";
  redirect(`/app/dms?sim=${encodeURIComponent(msg)}`);
}
