"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { PLANS, type PlanId } from "@/lib/plans";

export const billingTestMode = async () => process.env.BILLING_TEST_MODE === "1" || process.env.NODE_ENV !== "production";

/** Solo en modo pruebas: cambia de plan sin cobro. El cobro real llegará con Stripe. */
export async function switchPlan(formData: FormData) {
  if (!(await billingTestMode())) return;
  const user = await requireUser();
  const id = String(formData.get("plan"));
  if (id in PLANS) await db.user.update({ where: { id: user.id }, data: { plan: id as PlanId } });
  revalidatePath("/app", "layout");
}
