// Vista previa ilustrativa del panel (datos de ejemplo, no reales).
const BARS = [28, 34, 31, 42, 48, 55, 63, 70, 78, 92];

export function AppPreview() {
  return (
    <div className="relative mx-auto w-full max-w-[560px]" aria-hidden="true">
      <div className="absolute -inset-10 -z-10 rounded-full bg-violet/25 blur-3xl" />
      <div className="absolute -right-6 -bottom-10 -z-10 size-56 rounded-full bg-gold/15 blur-3xl" />

      <div className="rounded-3xl border border-white/10 bg-surface/80 p-2 shadow-[0_40px_120px_-40px_rgb(0_0_0/0.9)] backdrop-blur">
        <div className="flex items-center gap-1.5 px-3 py-2">
          <span className="size-2.5 rounded-full bg-[#ff5f57]/80" />
          <span className="size-2.5 rounded-full bg-[#febc2e]/80" />
          <span className="size-2.5 rounded-full bg-[#28c840]/80" />
          <span className="ml-3 rounded-md bg-surface-2 px-3 py-0.5 text-[11px] text-muted">impulsa.app/app</span>
        </div>
        <div className="grid gap-3 rounded-2xl bg-ink/80 p-4 sm:grid-cols-5">
          <div className="rounded-2xl border border-gold/30 bg-surface p-4 sm:col-span-3">
            <p className="text-xs text-muted">Seguidores · ejemplo</p>
            <p className="font-display text-3xl font-bold">12.480</p>
            <p className="text-xs font-semibold text-ok">+1.204 este mes</p>
            <div className="mt-4 flex h-24 items-end gap-1.5">
              {BARS.map((h, i) => (
                <span key={i} className={`flex-1 rounded-t-md ${i === BARS.length - 1 ? "bg-gold" : "bg-[#34344a]"}`} style={{ height: `${h}%` }} />
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-3 sm:col-span-2">
            <div className="rounded-2xl border border-line bg-surface p-3">
              <p className="text-[11px] font-bold tracking-wide text-violet-soft">IDEA DE LA IA</p>
              <p className="mt-1 text-sm leading-snug font-semibold">3 errores al preparar café en casa (y cómo evitarlos)</p>
              <div className="mt-2.5 flex gap-1.5">
                <span className="rounded-lg bg-gold px-2 py-1 text-[11px] font-bold text-gold-ink">Aprobar</span>
                <span className="rounded-lg bg-surface-2 px-2 py-1 text-[11px] text-muted">Descartar</span>
              </div>
            </div>
            <div className="rounded-2xl border border-line bg-surface p-3">
              <p className="text-[11px] font-bold tracking-wide text-ok">DM AUTOMÁTICO</p>
              <p className="mt-1.5 w-fit rounded-xl rounded-bl-sm bg-surface-2 px-2.5 py-1.5 text-xs">INFO 🙌</p>
              <p className="mt-1.5 ml-auto w-fit rounded-xl rounded-br-sm bg-violet px-2.5 py-1.5 text-xs text-white">¡Hola! Aquí tienes la carta 👉</p>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute -bottom-6 -left-4 hidden items-center gap-2.5 rounded-2xl border border-white/10 bg-surface/90 px-3.5 py-2.5 shadow-xl backdrop-blur sm:flex">
        <span className="flex size-8 items-center justify-center rounded-full bg-ok-tint text-ok">✓</span>
        <span className="text-xs"><span className="block font-bold">Publicado en Instagram</span><span className="text-muted">Hoy, 19:30 · mejor hora</span></span>
      </div>
    </div>
  );
}
