import Link from "next/link";
import { requireBrand } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDateTime } from "@/lib/time";
import { Stat } from "@/components/Stat";

export default async function Inicio() {
  const { user, brand } = await requireBrand();
  const weekAgo = new Date(Date.now() - 7 * 86400000);
  const startOfDay = new Date(new Date().setHours(0, 0, 0, 0));

  const [accounts, scheduled, pendingIdeas, dmsToday, nextPosts] = await Promise.all([
    db.socialAccount.findMany({ where: { brandId: brand.id }, include: { snapshots: { where: { takenAt: { gte: weekAgo } }, orderBy: { takenAt: "asc" } } } }),
    db.post.count({ where: { brandId: brand.id, status: "scheduled" } }),
    db.idea.count({ where: { brandId: brand.id, status: "pending" } }),
    db.automationEvent.count({ where: { status: "sent", createdAt: { gte: startOfDay }, automation: { brandId: brand.id } } }),
    db.post.findMany({ where: { brandId: brand.id, status: "scheduled" }, orderBy: { scheduledAt: "asc" }, take: 3 }),
  ]);

  const followers = accounts.reduce((sum, a) => sum + a.followers, 0);
  const weekGain = accounts.reduce((sum, a) => sum + (a.snapshots.length ? a.followers - a.snapshots[0].followers : 0), 0);
  const series = dailySeries(accounts.map((a) => a.snapshots));
  const max = Math.max(...series);
  const min = Math.min(...series);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="text-sm text-muted">{brand.name}</p>
        <h1 className="h1">Hola, {user.name.split(" ")[0]}</h1>
      </div>

      {accounts.length === 0 ? (
        <Link href="/app/cuentas" className="card border-gold/40 hover:-translate-y-0.5 hover:border-gold/70">
          <p className="h2">Conecta tu primera red</p>
          <p className="mt-1 text-sm text-muted">Conecta Instagram o Facebook para empezar a crecer en piloto automático.</p>
          <span className="btn-gold mt-4">Conectar ahora</span>
        </Link>
      ) : (
        <Link href="/app/analitica" className="card block border-[#4a3e26] p-5 hover:-translate-y-0.5 hover:border-gold/60">
          <p className="text-sm text-muted">Seguidores</p>
          <p className="font-display text-4xl font-bold tracking-tight">{followers.toLocaleString("es-ES")}</p>
          <p className={`text-sm font-semibold ${weekGain >= 0 ? "text-ok" : "text-danger"}`}>
            {weekGain >= 0 ? "+" : ""}{weekGain.toLocaleString("es-ES")} esta semana
          </p>
          <div className="mt-4 flex h-14 items-end gap-2" aria-hidden="true">
            {series.map((v, i) => (
              <div key={i} className={`flex-1 rounded ${i === series.length - 1 ? "bg-gold" : "bg-[#2e2e40]"}`} style={{ height: `${max === min ? 50 : 15 + ((v - min) / (max - min)) * 85}%` }} />
            ))}
          </div>
          <p className="mt-3 text-sm font-semibold text-gold">Ver analítica completa →</p>
        </Link>
      )}

      <Link href="/app/piloto" className="card block hover:-translate-y-0.5 hover:border-violet-soft/50">
        <div className="flex items-center justify-between">
          <span className="h2">Piloto automático</span>
          <span className={`chip ${brand.autopilotOn ? "bg-ok-tint text-ok" : "bg-surface-2 text-muted"}`}>{brand.autopilotOn ? "Activo" : "En pausa"}</span>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2">
          <Stat value={scheduled} label="posts programados" />
          <Stat value={pendingIdeas} label="ideas por aprobar" />
          <Stat value={dmsToday} label="DMs enviados hoy" />
        </div>
      </Link>

      <div className="card">
        <p className="h2">Próximas publicaciones</p>
        {nextPosts.length === 0 ? (
          <p className="mt-2 text-sm text-muted">No hay nada programado. <Link href="/app/piloto" className="font-semibold text-gold underline-offset-4 hover:underline">Genera ideas con IA</Link></p>
        ) : (
          <ul className="mt-2 divide-y divide-line">
            {nextPosts.map((p) => (
              <li key={p.id} className="flex items-center gap-3 py-2.5 text-sm">
                <span className="size-2 shrink-0 rounded-full bg-violet" />
                <span className="flex-1 truncate">{p.caption.split("\n")[0]}</span>
                <span className="shrink-0 text-xs text-muted">{formatDateTime(p.scheduledAt, brand.timezone)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {user.plan === "free" && (
        <Link href="/app/planes" className="flex items-center gap-3 rounded-2xl border border-violet/30 bg-violet-tint p-4 transition hover:-translate-y-0.5 hover:border-violet-soft/60 hover:shadow-[0_10px_30px_-12px_rgb(91_61_245/0.6)]">
          <div className="flex-1">
            <p className="text-sm font-bold">Más redes e ideas ilimitadas</p>
            <p className="text-sm text-muted">Disponible en el plan Pro</p>
          </div>
          <span className="btn-violet min-h-9 rounded-full">Mejorar</span>
        </Link>
      )}
    </div>
  );
}

/** Seguidores totales al final de cada uno de los últimos 7 días, a partir de las fotos diarias. */
function dailySeries(perAccount: { followers: number; takenAt: Date }[][]): number[] {
  const today = new Date(new Date().setHours(23, 59, 59, 999)).getTime();
  return Array.from({ length: 7 }, (_, i) => {
    const endOfDay = today - (6 - i) * 86400000;
    return perAccount.reduce((sum, snaps) => {
      const last = snaps.filter((s) => s.takenAt.getTime() <= endOfDay).at(-1);
      return sum + (last?.followers ?? 0);
    }, 0);
  });
}
