import { NextResponse, type NextRequest } from "next/server";
import { cookies } from "next/headers";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { encrypt } from "@/lib/crypto";
import { env } from "@/lib/env";
import { exchangeCode, listPages, MetaError } from "@/lib/meta";

// Meta devuelve aquí al usuario tras el login. Guardamos (cifradas) todas las páginas
// que administra y le llevamos a elegir cuáles importar y en qué marca.
export async function GET(req: NextRequest) {
  const user = await requireUser();
  const back = (q: string) => NextResponse.redirect(`${env.appUrl()}/app/cuentas?${q}`);

  const params = req.nextUrl.searchParams;
  const jar = await cookies();
  const expected = jar.get("meta_oauth_state")?.value;
  jar.delete("meta_oauth_state");
  if (params.get("error")) return back("error=cancelado");
  const code = params.get("code");
  if (!code || !expected || params.get("state") !== expected) return back("error=estado_invalido");

  try {
    const userToken = await exchangeCode(code);
    const pages = await listPages(userToken);
    if (pages.length === 0) return back("error=sin_paginas");
    await db.metaImport.deleteMany({ where: { userId: user.id } });
    const pending = await db.metaImport.create({ data: { userId: user.id, pagesEnc: encrypt(JSON.stringify(pages)) } });
    return NextResponse.redirect(`${env.appUrl()}/app/cuentas/importar?id=${pending.id}`);
  } catch (error) {
    if (error instanceof MetaError) return back(`error=${encodeURIComponent(error.message)}`);
    throw error;
  }
}
