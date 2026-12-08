import { requireBrand } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDateTime } from "@/lib/time";
import { approveIdea, cancelPost, createIdeas, discardIdea, publishNow, setPostsPerWeek, toggleAutopilot } from "./actions";
import { FormError } from "@/components/FormError";
import { SubmitButton } from "@/components/SubmitButton";
import { platformName } from "@/components/PlatformBadge";

const DAYS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
const STATUS: Record<string, { label: string; cls: string }> = {
  scheduled: { label: "Programado", cls: "bg-violet-tint text-violet-soft" },
  publishing: { label: "Publicando", cls: "bg-violet-tint text-violet-soft" },
  published: { label: "Publicado", cls: "bg-ok-tint text-ok" },
  failed: { label: "Error", cls: "bg-warn-tint text-warn" },
};

export default async function Piloto({ searchParams }: { searchParams: Promise<{ aviso?: string }> }) {
  const { brand } = await requireBrand();
  const { aviso } = await searchParams;
  const [ideas, posts] = await Promise.all([
    db.idea.findMany({ where: { brandId: brand.id, status: "pending" }, orderBy: [{ suggestedDay: "asc" }] }),
    db.post.findMany({ where: { brandId: brand.id }, orderBy: { scheduledAt: "desc" }, take: 20 }),
  ]);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <h1 className="h1">Piloto automático</h1>
        <form action={toggleAutopilot}>
          <button role="switch" aria-checked={brand.autopilotOn} aria-label="Activar o pausar el piloto automático" className={`flex h-8 w-14 cursor-pointer rounded-full p-1 transition hover:brightness-125 ${brand.autopilotOn ? "justify-end bg-[#1BA35A]" : "justify-start bg-[#3a3a4a]"}`}>
            <span className="size-6 rounded-full bg-text" />
          </button>
        </form>
      </div>
      <p className="-mt-3 text-sm text-muted">{brand.autopilotOn ? "Activo · lo que apruebes se publica solo a su hora" : "En pausa · no se publicará nada"}</p>

      <FormError message={aviso} />

      <div className="card flex flex-col gap-3">
        <span className="text-sm font-semibold text-muted">Publicaciones por semana</span>
        <div className="grid grid-cols-4 gap-2">
          {[1, 3, 5, 7].map((n) => (
            <form key={n} action={setPostsPerWeek}>
              <input type="hidden" name="n" value={n} />
              <button aria-pressed={brand.postsPerWeek === n} className={`min-h-11 w-full cursor-pointer rounded-xl font-bold transition hover:-translate-y-px ${brand.postsPerWeek === n ? "bg-gold text-gold-ink shadow-[0_6px_18px_-8px_rgb(226_196_138/0.6)]" : "border border-line bg-surface-2 hover:border-[#45455c] hover:bg-[#262634]"}`}>{n}</button>
            </form>
          ))}
        </div>
        <form action={createIdeas}>
          <SubmitButton className="btn-violet w-full" pendingText="La IA está pensando…">Generar ideas para esta semana</SubmitButton>
        </form>
      </div>

      <section aria-label="Ideas para aprobar" className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between">
          <h2 className="h2">Ideas de la IA para aprobar</h2>
          <span className="text-sm text-muted">{ideas.length ? `${ideas.length} pendientes` : "Todo al día"}</span>
        </div>
        {ideas.map((idea) => (
          <article key={idea.id} className="card flex flex-col gap-3">
            <div className="flex flex-wrap gap-1.5">
              <span className="chip bg-violet-tint capitalize text-violet-soft">{idea.format}</span>
              <span className="chip bg-surface-2 text-muted">{idea.platforms.split(",").map(platformName).join(" · ")}</span>
              <span className="chip bg-surface-2 text-muted">{DAYS[idea.suggestedDay]} · {idea.suggestedTime}</span>
            </div>
            <div>
              <h3 className="font-semibold">{idea.title}</h3>
              <p className="mt-1 text-sm text-gold">«{idea.hook}»</p>
              <p className="mt-1 text-xs text-muted">{idea.why}</p>
            </div>
            <form action={approveIdea} className="flex flex-col gap-2">
              <input type="hidden" name="ideaId" value={idea.id} />
              <label className="label mb-0" htmlFor={`cap_${idea.id}`}>Texto (puedes editarlo)</label>
              <textarea className="input min-h-32 py-2.5 leading-relaxed" id={`cap_${idea.id}`} name="caption" defaultValue={idea.caption} />
              <p className="text-xs text-muted">{idea.hashtags.split(" ").map((t) => `#${t}`).join(" ")}</p>
              <label className="label mb-0" htmlFor={`img_${idea.id}`}>Imagen (URL pública, obligatoria en Instagram)</label>
              <input className="input" id={`img_${idea.id}`} name="mediaUrl" type="url" placeholder="https://…/foto.jpg" />
              <div className="flex gap-2">
                <button className="btn-violet flex-1">Aprobar y programar</button>
                <button formAction={discardIdea} className="btn-ghost">Descartar</button>
              </div>
            </form>
          </article>
        ))}
      </section>

      <section aria-label="Publicaciones" className="flex flex-col gap-2">
        <h2 className="h2">Publicaciones</h2>
        {posts.length === 0 && <p className="text-sm text-muted">Aún no hay publicaciones. Aprueba una idea para programarla.</p>}
        {posts.map((p) => (
          <div key={p.id} className="card flex flex-col gap-2 p-3.5">
            <div className="flex items-center gap-2">
              <span className={`chip ${STATUS[p.status]?.cls}`}>{STATUS[p.status]?.label ?? p.status}</span>
              <span className="text-xs text-muted">{formatDateTime(p.publishedAt ?? p.scheduledAt, brand.timezone)} · {p.platforms.split(",").map(platformName).join(" · ")}</span>
            </div>
            <p className="line-clamp-2 text-sm">{p.caption}</p>
            {p.error && <p className="text-xs text-warn">{p.error}</p>}
            {(p.status === "scheduled" || p.status === "failed") && (
              <form className="flex gap-2">
                <input type="hidden" name="postId" value={p.id} />
                <button formAction={publishNow} className="btn-ghost min-h-9 text-xs">Publicar ahora</button>
                {p.status === "scheduled" && <button formAction={cancelPost} className="min-h-9 cursor-pointer rounded-lg px-2 text-xs text-muted hover:bg-danger/10 hover:text-danger">Cancelar</button>}
              </form>
            )}
          </div>
        ))}
      </section>
    </div>
  );
}
