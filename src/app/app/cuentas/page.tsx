import Link from "next/link";
import { requireBrand } from "@/lib/auth";
import { db } from "@/lib/db";
import { env } from "@/lib/env";
import { plan } from "@/lib/plans";
import { connectDemo, disconnectAccount, setActiveBrand, updateBrand } from "./actions";
import { PlatformBadge } from "@/components/PlatformBadge";
import { FormError } from "@/components/FormError";

const ERRORS: Record<string, string> = {
  cancelado: "Has cancelado la conexión con Meta.",
  estado_invalido: "La conexión ha caducado. Vuelve a intentarlo.",
  sin_paginas: "Tu cuenta de Facebook no administra ninguna página. Crea una página (gratis) y vincúlale tu Instagram profesional.",
  meta_no_configurado: "La conexión real con Meta no está configurada en el servidor. Usa el modo demo para probar.",
  importacion_caducada: "La selección de páginas ha caducado. Vuelve a conectar.",
};

const SOON = ["tiktok", "linkedin", "youtube"];

export default async function Cuentas({ searchParams }: { searchParams: Promise<{ error?: string; aviso?: string; ok?: string }> }) {
  const { user, brand } = await requireBrand();
  const { error, aviso, ok } = await searchParams;
  const [brands, accounts] = await Promise.all([
    db.brand.findMany({ where: { userId: user.id }, include: { _count: { select: { accounts: true } } }, orderBy: { createdAt: "asc" } }),
    db.socialAccount.findMany({ where: { brandId: brand.id }, orderBy: { platform: "asc" } }),
  ]);
  const limits = plan(user.plan);
  const metaReady = env.metaEnabled();

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="h1">Tus cuentas</h1>
        <p className="mt-1 text-sm text-muted">Conecta tus redes con el inicio de sesión oficial de Meta. Nunca te pedimos la contraseña.</p>
      </div>

      <FormError message={error ? ERRORS[error] ?? error : aviso} />
      {ok && <p className="rounded-xl bg-ok-tint px-3 py-2 text-sm text-ok">Cuentas importadas correctamente.</p>}

      <section aria-label="Marcas" className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between">
          <h2 className="h2">Marcas</h2>
          <span className="text-xs text-muted">{brands.length} de {limits.maxBrands}</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {brands.map((b) => (
            <form key={b.id} action={setActiveBrand}>
              <input type="hidden" name="brandId" value={b.id} />
              <button aria-pressed={b.id === brand.id} className={`min-h-10 cursor-pointer rounded-full px-4 text-sm font-semibold transition hover:-translate-y-px ${b.id === brand.id ? "bg-gold text-gold-ink" : "border border-line bg-surface hover:border-[#45455c] hover:bg-surface-2"}`}>
                {b.name} <span className="font-normal opacity-70">· {b._count.accounts}</span>
              </button>
            </form>
          ))}
          {brands.length < limits.maxBrands ? (
            <Link href="/onboarding" className="flex min-h-10 items-center rounded-full border border-dashed border-[#4a4a5e] px-4 text-sm text-muted hover:border-gold/60 hover:text-gold">+ Marca</Link>
          ) : (
            <Link href="/app/planes" className="flex min-h-10 items-center rounded-full border border-dashed border-[#4a4a5e] px-4 text-sm text-violet-soft hover:border-violet-soft hover:bg-violet-tint">Más marcas con Agencia</Link>
          )}
        </div>
      </section>

      <section aria-label="Redes conectadas" className="flex flex-col gap-2">
        <h2 className="h2">Redes de {brand.name}</h2>
        {accounts.map((a) => (
          <div key={a.id} className="card flex items-center gap-3 p-3.5">
            <PlatformBadge platform={a.platform} />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{a.username} {a.demo && <span className="chip ml-1 bg-surface-2 text-muted">demo</span>}</p>
              <p className="text-sm text-muted">{a.followers.toLocaleString("es-ES")} seguidores</p>
            </div>
            <form action={disconnectAccount}>
              <input type="hidden" name="accountId" value={a.id} />
              <button className="min-h-10 cursor-pointer rounded-full px-3 text-sm text-muted hover:bg-danger/10 hover:text-danger">Quitar</button>
            </form>
          </div>
        ))}

        <div className="card flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <PlatformBadge platform="facebook" />
            <PlatformBadge platform="instagram" />
            <p className="flex-1 text-sm">Facebook e Instagram: importa <strong>todas las páginas</strong> que administras y elige en qué marca va cada una.</p>
          </div>
          {metaReady ? (
            <a href="/api/meta/connect" className="btn-violet">Conectar con Facebook</a>
          ) : (
            <form action={connectDemo} className="flex flex-col gap-2">
              <button className="btn-violet w-full">Conectar (modo demo)</button>
              <p className="text-xs text-muted">Modo demo: el servidor aún no tiene las claves de Meta. Se simulan 3 páginas para que pruebes el flujo.</p>
            </form>
          )}
        </div>

        {SOON.map((p) => (
          <div key={p} className="card flex items-center gap-3 p-3.5 opacity-70">
            <PlatformBadge platform={p} />
            <p className="flex-1 font-semibold capitalize">{p === "youtube" ? "YouTube" : p === "tiktok" ? "TikTok" : "LinkedIn"}</p>
            <span className="chip bg-violet-tint text-violet-soft">Próximamente</span>
          </div>
        ))}

        <p className="rounded-2xl bg-warn-tint p-3.5 text-sm leading-relaxed text-warn">
          <strong>Instagram</strong> debe ser una cuenta Profesional (Empresa o Creador) vinculada a una página de Facebook. Tu perfil personal de Facebook no se puede gestionar: Meta solo permite publicar en páginas.
        </p>
      </section>

      <section aria-label="Perfil de la marca" className="card">
        <h2 className="h2">Perfil de {brand.name}</h2>
        <p className="mt-1 text-sm text-muted">La IA usa estos datos para generar tus ideas.</p>
        <form action={updateBrand} className="mt-4 flex flex-col gap-3">
          <div><label className="label" htmlFor="niche">Nicho</label><input className="input" id="niche" name="niche" defaultValue={brand.niche} placeholder="Ej.: cafetería de especialidad en Valencia" /></div>
          <div><label className="label" htmlFor="description">¿Qué ofreces y a quién?</label><textarea className="input min-h-20 py-2.5" id="description" name="description" defaultValue={brand.description} maxLength={600} /></div>
          <button className="btn-ghost self-start">Guardar perfil</button>
        </form>
      </section>
    </div>
  );
}
