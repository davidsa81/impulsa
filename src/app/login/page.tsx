import Link from "next/link";
import { login } from "../auth-actions";
import { Logo } from "@/components/Logo";
import { FormError } from "@/components/FormError";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col px-7 pt-14 pb-9">
      <Link href="/"><Logo /></Link>
      <h1 className="mt-12 h1">Inicia sesión</h1>
      <form action={login} className="mt-6 flex flex-col gap-4">
        <FormError message={error} />
        <div><label className="label" htmlFor="email">Email</label><input className="input" id="email" name="email" type="email" autoComplete="email" required /></div>
        <div><label className="label" htmlFor="password">Contraseña</label><input className="input" id="password" name="password" type="password" autoComplete="current-password" required /></div>
        <button className="btn-gold mt-2">Entrar</button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">¿No tienes cuenta? <Link href="/registro" className="font-semibold text-gold underline-offset-4 hover:underline">Créala gratis</Link></p>
    </main>
  );
}
