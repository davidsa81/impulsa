import { redirect } from "next/navigation";
import { requireBrand } from "@/lib/auth";
import { db } from "@/lib/db";
import { plan } from "@/lib/plans";
import { importPages, loadImport } from "../actions";
import { PlatformBadge } from "@/components/PlatformBadge";

export default async function Importar({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  const { user, brand } = await requireBrand();
  const { id } = await searchParams;
  const pages = id ? await loadImport(id) : null;
  if (!id || !pages) redirect("/app/cuentas?error=importacion_caducada");

  const brands = await db.brand.findMany({ where: { userId: user.id }, orderBy: { createdAt: "asc" } });
  const canCreate = brands.length < plan(user.plan).maxBrands;

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="h1">Elige tus páginas</h1>
        <p className="mt-1 text-sm text-muted">
          Administras {pages.length} {pages.length === 1 ? "página" : "páginas"}. Elige cuáles gestionar y en qué marca va cada una.
          {!canCreate && " Tu plan no permite crear más marcas: con el plan Agencia cada página puede ser su propia marca."}
        </p>
      </div>
      <form action={importPages} className="flex flex-col gap-3">
        <input type="hidden" name="importId" value={id} />
        {pages.map((page, i) => (
          <div key={page.id} className="card flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <PlatformBadge platform="facebook" size={36} />
              {page.instagram_business_account && <PlatformBadge platform="instagram" size={36} />}
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{page.name}</p>
                <p className="text-xs text-muted">
                  {page.instagram_business_account ? `Instagram vinculado: @${page.instagram_business_account.username}` : "Sin Instagram profesional vinculado"}
                </p>
              </div>
            </div>
            <label className="label mb-0" htmlFor={`brand_${page.id}`}>Gestionar en</label>
            <select className="input" id={`brand_${page.id}`} name={`brand_${page.id}`} defaultValue={i === 0 ? brand.id : canCreate ? "new" : "skip"}>
              {brands.map((b) => <option key={b.id} value={b.id}>Marca «{b.name}»</option>)}
              {canCreate && <option value="new">Nueva marca: «{page.name}»</option>}
              <option value="skip">No importar</option>
            </select>
          </div>
        ))}
        <button className="btn-gold min-h-13">Importar selección</button>
      </form>
    </div>
  );
}
