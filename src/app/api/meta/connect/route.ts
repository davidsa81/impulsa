import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { requireBrand } from "@/lib/auth";
import { env } from "@/lib/env";
import { oauthUrl } from "@/lib/meta";

// Inicia la conexión con Facebook/Instagram mediante el inicio de sesión oficial de Meta.
export async function GET() {
  await requireBrand();
  if (!env.metaEnabled()) return NextResponse.redirect(`${env.appUrl()}/app/cuentas?error=meta_no_configurado`);
  const state = randomBytes(16).toString("hex");
  (await cookies()).set("meta_oauth_state", state, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 600, path: "/" });
  return NextResponse.redirect(oauthUrl(state));
}
