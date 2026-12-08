import Link from "next/link";
import { Logo } from "@/components/Logo";

const POINTS = [
  "Ideas de publicaciones creadas con IA para tu nicho",
  "Publicación automática a la mejor hora",
  "Respuestas y DMs automáticos a tus comentarios",
];

export function AuthShell({ title, subtitle, children, footer }: { title: string; subtitle?: string; children: React.ReactNode; footer: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_1.1fr]">
      <main className="flex flex-col px-6 py-8 sm:px-12">
        <Link href="/" className="w-fit"><Logo size={32} /></Link>
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">
          <h1 className="font-display text-3xl font-bold tracking-tight">{title}</h1>
          {subtitle && <p className="mt-2 text-sm text-muted">{subtitle}</p>}
          <div className="mt-8">{children}</div>
          <p className="mt-8 text-center text-sm text-muted">{footer}</p>
        </div>
      </main>
      <aside className="relative hidden overflow-hidden border-l border-white/5 bg-surface/50 lg:flex lg:flex-col lg:justify-center lg:px-16">
        <div className="absolute -top-32 -right-32 size-[28rem] rounded-full bg-violet/25 blur-3xl" />
        <div className="absolute -bottom-40 -left-20 size-96 rounded-full bg-gold/10 blur-3xl" />
        <div className="relative max-w-md">
          <p className="text-sm font-bold tracking-widest text-gold">IMPULSA</p>
          <h2 className="mt-4 font-display text-4xl leading-tight font-bold tracking-tight">Crece en tus redes mientras te dedicas a tu negocio.</h2>
          <ul className="mt-10 flex flex-col gap-4">
            {POINTS.map((p) => (
              <li key={p} className="flex items-start gap-3 text-[15px]">
                <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-gold/15 text-xs text-gold" aria-hidden="true">✓</span>{p}
              </li>
            ))}
          </ul>
          <div className="mt-12 rounded-2xl border border-white/10 bg-ink/60 p-5 backdrop-blur">
            <p className="text-xs font-bold tracking-wide text-ok">SIN RIESGOS PARA TU CUENTA</p>
            <p className="mt-2 text-sm leading-relaxed text-muted">Conexión oficial de Meta, sin contraseñas y sin bots de seguir y dejar de seguir.</p>
          </div>
        </div>
      </aside>
    </div>
  );
}
