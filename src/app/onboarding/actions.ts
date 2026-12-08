"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { plan } from "@/lib/plans";

const BrandSchema = z.object({
  name: z.string().trim().min(2, "Escribe el nombre de la marca o cuenta"),
  kind: z.enum(["personal", "negocio", "agencia"]),
  niche: z.string().trim().min(2, "Indica tu nicho"),
  description: z.string().trim().max(600).default(""),
  tone: z.enum(["cercano", "profesional", "divertido", "inspirador"]),
  goal: z.coerce.number().int().min(100).max(100000),
});

export async function createBrand(formData: FormData) {
  const user = await requireUser();
  const parsed = BrandSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) redirect(`/onboarding?error=${encodeURIComponent(parsed.error.issues[0].message)}`);

  const brands = await db.brand.count({ where: { userId: user.id } });
  if (brands >= plan(user.plan).maxBrands) {
    redirect(`/onboarding?error=${encodeURIComponent("Tu plan no permite más marcas. Mejora al plan Agencia.")}`);
  }

  const brand = await db.brand.create({ data: { ...parsed.data, userId: user.id } });
  await db.user.update({ where: { id: user.id }, data: { activeBrandId: brand.id } });
  redirect("/app/cuentas");
}
