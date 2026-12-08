import Link from "next/link";
import { redirect } from "next/navigation";
import { getUserId } from "@/lib/auth";
import { Logo } from "@/components/Logo";
import { AppPreview } from "@/components/landing/AppPreview";
import { PLANS, PLAN_COPY, type PlanId } from "@/lib/plans";

const Icon = ({ d }: { d: React.ReactNode }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
);

const FEATURES = [
  { title: "Ideas con IA para tu nicho", text: "La IA conoce tu marca, tu tono y tu público, y te propone publicaciones listas para aprobar.", icon: <path d="M12 3v2M5.6 5.6l1.4 1.4M3 12h2M18.4 5.6 17 7M21 12h-2M9 18h6M10 21h4M12 7a5 5 0 0 0-3 9h6a5 5 0 0 0-3-9z" /> },
  { title: "Piloto automático", text: "Aprueba con un toque y Impulsa publica en el mejor momento para tu audiencia.", icon: <path d="M13 2 4 14h7l-1 8 9-12h-7z" /> },
  { title: "Comentario → DM", text: "Cuando alguien comenta una palabra clave, le respondes y le envías un mensaje privado al instante.", icon: <path d="M4 5h16v11H8l-4 4zM8 10h8M8 13h5" /> },
  { title: "Todas tus páginas en un sitio", text: "Importa todas las páginas de Facebook que administras y sus cuentas de Instagram.", icon: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></> },
  { title: "Analítica que se entiende", text: "Evolución de seguidores, publicaciones y DMs por marca, sin hojas de cálculo.", icon: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /> },
  { title: "Crecimiento limpio", text: "Conexión oficial con cada red. Nada de bots de seguir y dejar de seguir que ponen tu cuenta en riesgo.", icon: <path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6zM9 12l2 2 4-4" /> },
];

const STEPS = [
  { n: "01", title: "Conecta tus redes", text: "Inicia sesión con Facebook y elige qué páginas e Instagram quieres gestionar." },
  { n: "02", title: "Cuéntale tu negocio a la IA", text: "Tu nicho, tu público y tu tono. Con eso genera ideas a tu medida cada semana." },
  { n: "03", title: "Aprueba y olvídate", text: "Impulsa publica, responde comentarios y envía DMs mientras tú te dedicas a lo tuyo." },
];

const AUDIENCES = [
  { title: "Creadores", text: "Publica con constancia sin quemarte y convierte comentarios en conversaciones.", tag: "Marca personal" },
  { title: "Pequeños negocios", text: "Una cafetería, una clínica, una tienda: atrae clientes del barrio con contenido que funciona.", tag: "Negocio local" },
  { title: "Agencias", text: "Gestiona las redes de todos tus clientes desde un único panel, marca por marca.", tag: "Hasta 10 marcas" },
];

const FAQ = [
  { q: "¿Impulsa sigue y deja de seguir cuentas por mí?", a: "No. Esas prácticas violan las normas de Instagram y Facebook y pueden bloquear tu cuenta. Impulsa te hace crecer con contenido constante, buenas horas de publicación y respuestas rápidas." },
  { q: "¿Necesitáis mi contraseña?", a: "Nunca. La conexión se hace con el inicio de sesión oficial de Meta y puedes revocar el acceso cuando quieras." },
  { q: "¿Qué redes puedo conectar?", a: "Hoy Instagram profesional y páginas de Facebook. TikTok, LinkedIn y YouTube llegarán próximamente." },
  { q: "¿Puedo probarlo gratis?", a: "Sí. El plan Gratis no caduca y no pide tarjeta. Además hay un modo demo para ver todo funcionando sin conectar nada." },
];

export default async function Home() {
  if (await getUserId()) redirect("/app");
  const plans = Object.keys(PLANS) as PlanId[];
  return (
    <div className="overflow-x-clip">
      <header className="sticky top-0 z-30 border-b border-white/5 bg-ink/70 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <Link href="/" aria-label="Impulsa, inicio"><Logo size={32} /></Link>
          <nav aria-label="Secciones" className="hidden gap-7 text-sm text-muted md:flex">
            <a href="#funciones" className="hover:text-text">Funciones</a>
            <a href="#como-funciona" className="hover:text-text">Cómo funciona</a>
            <a href="#precios" className="hover:text-text">Precios</a>
            <a href="#faq" className="hover:text-text">Preguntas</a>
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/login" className="hidden rounded-xl px-3 py-2 text-sm font-semibold text-muted hover:bg-surface-2 hover:text-text sm:block">Entrar</Link>
            <Link href="/registro" className="btn-gold min-h-10 px-4">Empezar gratis</Link>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="relative">
          <div className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_right,rgb(255_255_255/0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgb(255_255_255/0.03)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" />
          <div className="mx-auto grid max-w-6xl items-center gap-16 px-5 pt-16 pb-24 md:pt-24 lg:grid-cols-2">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-violet/40 bg-violet-tint/70 px-3 py-1 text-xs font-semibold text-violet-soft">
                <span className="size-1.5 animate-pulse rounded-full bg-violet-soft" /> Nuevo · ideas con IA para tu nicho
              </span>
              <h1 className="mt-6 font-display text-[2.6rem] leading-[1.05] font-bold tracking-tight md:text-6xl">
                Crece en tus redes, <span className="bg-gradient-to-r from-gold via-[#f3dcb0] to-violet-soft bg-clip-text text-transparent">en piloto automático.</span>
              </h1>
              <p className="mt-6 max-w-lg text-lg leading-relaxed text-muted">Contenido creado con IA, publicado a la mejor hora y respuestas por DM al instante. Tú solo apruebas; Impulsa hace el resto.</p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Link href="/registro" className="btn-gold min-h-13 px-7 text-[15px]">Crear cuenta gratis <span aria-hidden="true">→</span></Link>
                <a href="#como-funciona" className="btn-ghost min-h-13 px-7 text-[15px]">Ver cómo funciona</a>
              </div>
              <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
                {["Sin tarjeta", "Conexión oficial de Meta", "Cancela cuando quieras"].map((t) => (
                  <li key={t} className="flex items-center gap-2"><span className="text-ok" aria-hidden="true">✓</span>{t}</li>
                ))}
              </ul>
            </div>
            <AppPreview />
          </div>
        </section>

        {/* Redes */}
        <section className="border-y border-white/5 bg-surface/40">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-10 gap-y-3 px-5 py-6 text-sm text-muted">
            <span className="text-xs font-bold tracking-widest text-[#6c6c84]">FUNCIONA CON</span>
            <span className="font-semibold text-text">Instagram</span>
            <span className="font-semibold text-text">Facebook</span>
            <span>TikTok <span className="text-xs text-[#6c6c84]">· pronto</span></span>
            <span>LinkedIn <span className="text-xs text-[#6c6c84]">· pronto</span></span>
            <span>YouTube <span className="text-xs text-[#6c6c84]">· pronto</span></span>
          </div>
        </section>

        {/* Funciones */}
        <section id="funciones" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-24">
          <p className="text-sm font-bold tracking-widest text-gold">FUNCIONES</p>
          <h2 className="mt-3 max-w-2xl font-display text-3xl font-bold tracking-tight md:text-4xl">Todo lo que necesitas para crecer, sin pasarte el día en el móvil.</h2>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <div key={f.title} className="card group p-6 hover:-translate-y-1">
                <span className="flex size-11 items-center justify-center rounded-xl border border-violet/30 bg-violet-tint text-violet-soft transition group-hover:border-gold/40 group-hover:text-gold"><Icon d={f.icon} /></span>
                <h3 className="mt-5 font-display text-lg font-bold">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{f.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Cómo funciona */}
        <section id="como-funciona" className="scroll-mt-20 border-y border-white/5 bg-surface/30">
          <div className="mx-auto max-w-6xl px-5 py-24">
            <p className="text-sm font-bold tracking-widest text-gold">CÓMO FUNCIONA</p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight md:text-4xl">En marcha en 5 minutos.</h2>
            <ol className="mt-12 grid gap-4 md:grid-cols-3">
              {STEPS.map((s) => (
                <li key={s.n} className="relative rounded-2xl border border-line bg-ink/60 p-6">
                  <span className="font-display text-5xl font-bold text-transparent [-webkit-text-stroke:1px_rgb(226_196_138/0.5)]">{s.n}</span>
                  <h3 className="mt-4 font-display text-lg font-bold">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Para quién */}
        <section className="mx-auto max-w-6xl px-5 py-24">
          <p className="text-sm font-bold tracking-widest text-gold">PARA QUIÉN</p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight md:text-4xl">Hecho para quien vive de sus redes.</h2>
          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {AUDIENCES.map((a) => (
              <div key={a.title} className="card p-6 hover:-translate-y-1 hover:border-gold/40">
                <span className="chip bg-gold/10 text-gold">{a.tag}</span>
                <h3 className="mt-4 font-display text-xl font-bold">{a.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{a.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Precios */}
        <section id="precios" className="scroll-mt-20 border-y border-white/5 bg-surface/30">
          <div className="mx-auto max-w-6xl px-5 py-24">
            <div className="text-center">
              <p className="text-sm font-bold tracking-widest text-gold">PRECIOS</p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight md:text-4xl">Empieza gratis. Crece cuando quieras.</h2>
              <p className="mt-3 text-muted">Sin permanencia. Cambia de plan o cancela cuando quieras.</p>
            </div>
            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {plans.map((id) => <PriceCard key={id} id={id} />)}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="mx-auto max-w-3xl scroll-mt-20 px-5 py-24">
          <p className="text-center text-sm font-bold tracking-widest text-gold">PREGUNTAS FRECUENTES</p>
          <h2 className="mt-3 text-center font-display text-3xl font-bold tracking-tight">Lo que suelen preguntarnos</h2>
          <div className="mt-10 flex flex-col gap-3">
            {FAQ.map((f) => (
              <details key={f.q} className="group rounded-2xl border border-line bg-surface open:border-[#3a3a4e] hover:border-[#3a3a4e]">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-semibold [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span className="text-xl text-muted transition group-open:rotate-45" aria-hidden="true">+</span>
                </summary>
                <p className="px-5 pb-5 text-sm leading-relaxed text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* CTA final */}
        <section className="mx-auto max-w-6xl px-5 pb-24">
          <div className="relative overflow-hidden rounded-3xl border border-violet/30 bg-gradient-to-br from-violet-tint via-surface to-surface px-6 py-16 text-center md:px-16">
            <div className="absolute -top-24 left-1/2 -z-0 size-72 -translate-x-1/2 rounded-full bg-violet/30 blur-3xl" />
            <div className="relative">
              <h2 className="font-display text-3xl font-bold tracking-tight md:text-4xl">Tu próxima publicación puede salir sola.</h2>
              <p className="mx-auto mt-4 max-w-xl text-muted">Crea tu cuenta, prueba el modo demo y conecta tus redes cuando estés listo.</p>
              <Link href="/registro" className="btn-gold mt-8 min-h-13 px-8 text-[15px]">Crear cuenta gratis <span aria-hidden="true">→</span></Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/5">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 py-8 text-sm text-muted sm:flex-row">
          <Logo size={26} />
          <p>© {new Date().getFullYear()} Impulsa. Crecimiento real, sin atajos.</p>
          <div className="flex gap-5">
            <Link href="/login" className="hover:text-text">Entrar</Link>
            <Link href="/registro" className="hover:text-text">Crear cuenta</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

function PriceCard({ id }: { id: PlanId }) {
  const p = PLANS[id];
  const copy = PLAN_COPY[id];
  const featured = id === "pro";
  return (
    <div className={`card relative flex flex-col p-6 hover:-translate-y-1 ${featured ? "border-violet/70 shadow-[0_20px_60px_-25px_rgb(91_61_245/0.7)]" : ""}`}>
      {featured && <span className="chip absolute -top-3 left-6 bg-violet text-white">Más elegido</span>}
      <h3 className="font-display text-lg font-bold">{p.name}</h3>
      <p className="mt-1 text-sm text-muted">{copy.tagline}</p>
      <p className="mt-5"><span className="font-display text-4xl font-bold">{p.priceEur} €</span> <span className="text-sm text-muted">{p.priceEur ? "/ mes" : "siempre"}</span></p>
      <ul className="mt-6 flex flex-1 flex-col gap-2.5 text-sm">
        {copy.features.map((f) => (
          <li key={f} className="flex gap-2.5"><span className={featured ? "text-violet-soft" : "text-gold"} aria-hidden="true">✓</span>{f}</li>
        ))}
      </ul>
      <Link href="/registro" className={`${featured ? "btn-violet" : "btn-ghost"} mt-7 w-full`}>{p.priceEur ? `Empezar con ${p.name}` : "Empezar gratis"}</Link>
    </div>
  );
}
