import { createBrand } from "./actions";
import { requireUser } from "@/lib/auth";
import { Logo } from "@/components/Logo";
import { FormError } from "@/components/FormError";
import { SubmitButton } from "@/components/SubmitButton";

const KINDS = [
  { id: "personal", title: "Creador o marca personal", desc: "Hacer crecer mi perfil" },
  { id: "negocio", title: "Pequeño negocio", desc: "Atraer clientes con mis redes" },
  { id: "agencia", title: "Agencia o freelance", desc: "Gestionar redes de clientes" },
];
const GOALS = [500, 2000, 10000];

export default async function Onboarding({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const user = await requireUser();
  const { error } = await searchParams;
  return (
    <main className="mx-auto max-w-xl px-5 pt-8 pb-16">
      <div className="flex items-center justify-between">
        <Logo size={32} />
        <ol className="flex items-center gap-2 text-xs font-semibold" aria-label="Progreso">
          <li className="flex items-center gap-1.5 text-gold" aria-current="step"><span className="flex size-6 items-center justify-center rounded-full bg-gold text-gold-ink">1</span><span className="hidden sm:inline">Tu marca</span></li>
          <li className="h-px w-6 bg-line" aria-hidden="true" />
          <li className="flex items-center gap-1.5 text-muted"><span className="flex size-6 items-center justify-center rounded-full border border-line">2</span><span className="hidden sm:inline">Conectar redes</span></li>
        </ol>
      </div>
      <p className="mt-10 text-sm text-muted">Hola, {user.name.split(" ")[0]} 👋</p>
      <h1 className="mt-1 font-display text-3xl font-bold tracking-tight md:text-4xl">Cuéntanos sobre tu cuenta</h1>
      <p className="mt-2 text-sm text-muted">La IA usa estos datos para crear contenido que atraiga a tu público.</p>

      <form action={createBrand} className="card mt-8 flex flex-col gap-6 p-5 hover:border-line sm:p-7">
        <FormError message={error} />
        <fieldset className="flex flex-col gap-2">
          <legend className="label">¿Cómo usarás Impulsa?</legend>
          {KINDS.map((k, i) => (
            <label key={k.id} className="flex cursor-pointer items-center gap-3 rounded-2xl border border-line bg-surface-2 p-3.5 transition hover:border-[#45455c] hover:bg-[#232331] has-checked:border-violet-soft has-checked:bg-violet-tint has-checked:shadow-[0_8px_24px_-14px_rgb(91_61_245/0.8)]">
              <input type="radio" name="kind" value={k.id} defaultChecked={i === 1} className="accent-violet-soft" />
              <span><span className="block text-[15px] font-bold">{k.title}</span><span className="block text-xs text-muted">{k.desc}</span></span>
            </label>
          ))}
        </fieldset>

        <div><label className="label" htmlFor="name">Nombre de la marca o cuenta</label><input className="input" id="name" name="name" placeholder="Café Lunar" required /></div>
        <div><label className="label" htmlFor="niche">Nicho</label><input className="input" id="niche" name="niche" placeholder="Cafetería de especialidad en Valencia" required /></div>
        <div>
          <label className="label" htmlFor="description">¿Qué ofreces y a quién?</label>
          <textarea className="input min-h-24 py-2.5" id="description" name="description" maxLength={600} placeholder="Café de especialidad y brunch para gente joven del barrio. Hacemos talleres de latte art los sábados." />
        </div>
        <div>
          <label className="label" htmlFor="tone">Tono</label>
          <select className="input" id="tone" name="tone" defaultValue="cercano">
            <option value="cercano">Cercano</option>
            <option value="profesional">Profesional</option>
            <option value="divertido">Divertido</option>
            <option value="inspirador">Inspirador</option>
          </select>
        </div>
        <fieldset>
          <legend className="label">Objetivo de nuevos seguidores en 90 días</legend>
          <div className="grid grid-cols-3 gap-2">
            {GOALS.map((g) => (
              <label key={g} className="flex min-h-12 cursor-pointer items-center justify-center rounded-xl border border-line bg-surface-2 font-display font-bold transition hover:-translate-y-px hover:border-[#45455c] has-checked:border-gold has-checked:bg-gold has-checked:text-gold-ink has-checked:shadow-[0_8px_22px_-10px_rgb(226_196_138/0.6)]">
                <input type="radio" name="goal" value={g} defaultChecked={g === 2000} className="sr-only" />+{g.toLocaleString("es-ES")}
              </label>
            ))}
          </div>
        </fieldset>
        <SubmitButton className="btn-gold min-h-13 text-[15px]" pendingText="Guardando…">Continuar: conectar mis redes →</SubmitButton>
      </form>
    </main>
  );
}
