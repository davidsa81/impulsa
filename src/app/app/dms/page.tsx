import { requireBrand } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDateTime } from "@/lib/time";
import { createAutomation, deleteAutomation, simulateComment, toggleAutomation } from "./actions";
import { FormError } from "@/components/FormError";

export default async function Dms({ searchParams }: { searchParams: Promise<{ aviso?: string; sim?: string }> }) {
  const { brand } = await requireBrand();
  const { aviso, sim } = await searchParams;
  const [automations, events, demoAccounts] = await Promise.all([
    db.automation.findMany({ where: { brandId: brand.id }, orderBy: { createdAt: "desc" } }),
    db.automationEvent.findMany({ where: { automation: { brandId: brand.id } }, include: { automation: { select: { keyword: true } } }, orderBy: { createdAt: "desc" }, take: 10 }),
    db.socialAccount.findMany({ where: { brandId: brand.id, demo: true } }),
  ]);

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="h1">Comentario → DM</h1>
        <p className="mt-1 text-sm text-muted">Quien comente tu palabra clave recibe una respuesta pública y un mensaje privado al instante, con una invitación a seguirte.</p>
      </div>
      <FormError message={aviso} />

      <section aria-label="Automatizaciones" className="flex flex-col gap-2">
        <h2 className="h2">Tus automatizaciones</h2>
        {automations.length === 0 && <p className="text-sm text-muted">Aún no tienes ninguna. Crea la primera abajo.</p>}
        {automations.map((a) => (
          <div key={a.id} className="card flex items-center gap-3 p-3.5">
            <div className="min-w-0 flex-1">
              <p className="font-semibold"><span className="mr-2 rounded-md bg-gold px-2 py-0.5 font-display text-sm text-gold-ink">{a.keyword}</span>{a.name}</p>
              <p className="mt-1 text-xs text-muted">{a.dmsSent} DMs enviados</p>
            </div>
            <form action={toggleAutomation}>
              <input type="hidden" name="id" value={a.id} />
              <button role="switch" aria-checked={a.active} aria-label={`Activar o pausar ${a.name}`} className={`flex h-7 w-12 cursor-pointer rounded-full p-0.5 transition hover:brightness-125 ${a.active ? "justify-end bg-[#1BA35A]" : "justify-start bg-[#3a3a4a]"}`}>
                <span className="size-6 rounded-full bg-text" />
              </button>
            </form>
            <form action={deleteAutomation}>
              <input type="hidden" name="id" value={a.id} />
              <button className="min-h-10 cursor-pointer rounded-lg px-2 text-xs text-muted hover:bg-danger/10 hover:text-danger">Borrar</button>
            </form>
          </div>
        ))}
      </section>

      <details className="card" open={automations.length === 0}>
        <summary className="h2 cursor-pointer">+ Nueva automatización</summary>
        <form action={createAutomation} className="mt-4 flex flex-col gap-3">
          <div><label className="label" htmlFor="name">Nombre interno</label><input className="input" id="name" name="name" placeholder="Guía gratis de recetas" required /></div>
          <div><label className="label" htmlFor="keyword">Palabra clave</label><input className="input uppercase" id="keyword" name="keyword" placeholder="RECETA" required /></div>
          <div><label className="label" htmlFor="publicReply">Respuesta pública al comentario</label><input className="input" id="publicReply" name="publicReply" defaultValue="¡Te lo acabo de mandar por privado!" required /></div>
          <div><label className="label" htmlFor="dmMessage">Mensaje privado</label><textarea className="input min-h-24 py-2.5" id="dmMessage" name="dmMessage" defaultValue="¡Aquí lo tienes! Si nos sigues, cada semana compartimos más contenido como este." required /></div>
          <div><label className="label" htmlFor="dmLink">Enlace (opcional)</label><input className="input" id="dmLink" name="dmLink" type="url" placeholder="https://…" /></div>
          <button className="btn-gold">Crear automatización</button>
        </form>
      </details>

      {demoAccounts.length > 0 && (
        <section aria-label="Simulador" className="card flex flex-col gap-3">
          <h2 className="h2">Simulador de comentarios</h2>
          <p className="text-sm text-muted">Prueba tus automatizaciones con las cuentas demo, sin publicar nada real.</p>
          {sim && <p className="rounded-xl bg-ok-tint px-3 py-2 text-sm text-ok">{sim}</p>}
          <form action={simulateComment} className="flex flex-col gap-3">
            <div>
              <label className="label" htmlFor="accountId">Cuenta</label>
              <select className="input" id="accountId" name="accountId">{demoAccounts.map((a) => <option key={a.id} value={a.id}>{a.username} ({a.platform})</option>)}</select>
            </div>
            <div><label className="label" htmlFor="username">Quién comenta</label><input className="input" id="username" name="username" defaultValue="maria.garcia" /></div>
            <div><label className="label" htmlFor="text">Comentario</label><input className="input" id="text" name="text" defaultValue={automations[0] ? `¡Quiero! ${automations[0].keyword}` : "Quiero la RECETA"} /></div>
            <button className="btn-violet">Simular comentario</button>
          </form>
        </section>
      )}

      <section aria-label="Actividad reciente" className="card">
        <h2 className="h2">Actividad reciente</h2>
        {events.length === 0 ? <p className="mt-2 text-sm text-muted">Sin actividad todavía.</p> : (
          <ul className="mt-2 divide-y divide-line">
            {events.map((e) => (
              <li key={e.id} className="flex items-center gap-3 py-2.5 text-sm">
                <span className={`chip ${e.status === "sent" ? "bg-ok-tint text-ok" : "bg-warn-tint text-warn"}`}>{e.status === "sent" ? "Enviado" : "Error"}</span>
                <span className="min-w-0 flex-1 truncate">@{e.fromUsername} · {e.automation.keyword}{e.error ? ` · ${e.error}` : ""}</span>
                <span className="shrink-0 text-xs text-muted">{formatDateTime(e.createdAt, brand.timezone)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
