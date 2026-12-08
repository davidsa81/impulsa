import Link from "next/link";
import { requireBrand } from "@/lib/auth";
import { db } from "@/lib/db";
import { PlatformBadge } from "@/components/PlatformBadge";
import { Stat } from "@/components/Stat";

const RANGES = { "7": "7 días", "30": "30 días", "90": "90 días" } as const;

export default async function Analitica({ searchParams }: { searchParams: Promise<{ r?: string }> }) {
  const { brand } = await requireBrand();
  const { r } = await searchParams;
  const range = (r && r in RANGES ? r : "30") as keyof typeof RANGES;
  const since = new Date(Date.now() - Number(range) * 86400000);

  const [accounts, published, dms, approved] = await Promise.all([
    db.socialAccount.findMany({ where: { brandId: brand.id }, include: { snapshots: { where: { takenAt: { gte: since } }, orderBy: { takenAt: "asc" } } } }),
    db.post.count({ where: { brandId: brand.id, status: "published", publishedAt: { gte: since } } }),
    db.automationEvent.count({ where: { status: "sent", createdAt: { gte: since }, automation: { brandId: brand.id } } }),
    db.idea.count({ where: { brandId: brand.id, status: "approved", createdAt: { gte: since } } }),
  ]);

  const gainOf = (a: (typeof accounts)[number]) => (a.snapshots.length ? a.followers - a.snapshots[0].followers : 0);
  const totalGain = accounts.reduce((s, a) => s + gainOf(a), 0);
  const totalFollowers = accounts.reduce((s, a) => s + a.followers, 0);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <h1 className="h1">Analítica</h1>
        <span className="chip bg-surface-2 text-muted">{brand.name}</span>
      </div>

      <nav aria-label="Periodo" className="grid grid-cols-3 rounded-xl bg-surface-2 p-1">
        {Object.entries(RANGES).map(([k, label]) => (
          <Link key={k} href={`/app/analitica?r=${k}`} aria-current={k === range ? "page" : undefined} className={`flex min-h-9 items-center justify-center rounded-lg text-sm font-bold ${k === range ? "bg-[#2c2c3c] text-text shadow-sm" : "text-muted hover:bg-surface-2 hover:text-text"}`}>{label}</Link>
        ))}
      </nav>

      {accounts.length === 0 ? (
        <div className="card text-sm text-muted">Conecta una red en <Link href="/app/cuentas" className="font-semibold text-gold underline-offset-4 hover:underline">Cuentas</Link> para ver tu analítica.</div>
      ) : (
        <>
          <div className="card border-[#4a3e26] p-5">
            <p className="text-sm text-muted">Nuevos seguidores · {RANGES[range]}</p>
            <p className={`font-display text-4xl font-bold ${totalGain >= 0 ? "" : "text-danger"}`}>{totalGain >= 0 ? "+" : ""}{totalGain.toLocaleString("es-ES")}</p>
            <p className="text-sm text-muted">{totalFollowers.toLocaleString("es-ES")} seguidores en total</p>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <Stat value={published} label="publicaciones" />
            <Stat value={dms} label="DMs enviados" />
            <Stat value={approved} label="ideas aprobadas" />
          </div>

          {accounts.map((a) => {
            const points = a.snapshots.map((s) => s.followers);
            const min = Math.min(...points);
            const max = Math.max(...points);
            const bars = sample(points, 24);
            return (
              <section key={a.id} aria-label={a.username} className="card flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <PlatformBadge platform={a.platform} size={34} />
                  <p className="flex-1 font-semibold">{a.username}</p>
                  <p className="text-right">
                    <span className="block font-display font-bold">{a.followers.toLocaleString("es-ES")}</span>
                    <span className={`text-xs font-semibold ${gainOf(a) >= 0 ? "text-ok" : "text-danger"}`}>{gainOf(a) >= 0 ? "+" : ""}{gainOf(a).toLocaleString("es-ES")}</span>
                  </p>
                </div>
                {bars.length > 1 ? (
                  <div className="flex h-20 items-end gap-1" role="img" aria-label={`Evolución de seguidores de ${a.username}: de ${min.toLocaleString("es-ES")} a ${max.toLocaleString("es-ES")}`}>
                    {bars.map((v, i) => (
                      <div key={i} className={`flex-1 rounded-sm ${i === bars.length - 1 ? "bg-gold" : "bg-[#2e2e40]"}`} style={{ height: `${max === min ? 50 : 15 + ((v - min) / (max - min)) * 85}%` }} />
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted">El historial se irá llenando día a día.</p>
                )}
              </section>
            );
          })}
        </>
      )}
    </div>
  );
}

function sample(values: number[], n: number) {
  if (values.length <= n) return values;
  return Array.from({ length: n }, (_, i) => values[Math.round((i * (values.length - 1)) / (n - 1))]);
}
