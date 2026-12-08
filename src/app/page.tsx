import Link from "next/link";
import { redirect } from "next/navigation";
import { getUserId } from "@/lib/auth";
import { Logo } from "@/components/Logo";

export default async function Home() {
  if (await getUserId()) redirect("/app");
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col px-7 pt-14 pb-9">
      <Logo />
      <h1 className="mt-16 font-display text-4xl leading-tight font-bold tracking-tight">Crece en todas tus redes, en piloto automático.</h1>
      <p className="mt-4 text-base leading-relaxed text-muted">Contenido con IA, publicación a la mejor hora y respuestas automáticas. Tú solo apruebas.</p>
      <ul className="mt-9 space-y-3 text-sm">
        {["Instagram y Facebook hoy; TikTok y LinkedIn muy pronto", "Para creadores, negocios y agencias", "Sin contraseñas: conexión oficial de cada red"].map((t) => (
          <li key={t} className="flex items-center gap-3"><span className="size-2 rounded-full bg-gold" />{t}</li>
        ))}
      </ul>
      <div className="flex-1" />
      <div className="mt-10 flex flex-col gap-2.5">
        <Link href="/registro" className="btn-gold min-h-13 text-[15px]">Crear cuenta gratis</Link>
        <Link href="/login" className="btn-ghost min-h-13 text-[15px]">Ya tengo cuenta</Link>
      </div>
    </main>
  );
}
