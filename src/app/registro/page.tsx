import Link from "next/link";
import { register } from "../auth-actions";
import { Logo } from "@/components/Logo";
import { FormError } from "@/components/FormError";

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col px-7 pt-14 pb-9">
      <Link href="/"><Logo /></Link>
      <h1 className="mt-12 h1">Crea tu cuenta</h1>
      <p className="mt-1 text-sm text-muted">Gratis. Sin tarjeta.</p>
      <form action={register} className="mt-6 flex flex-col gap-4">
        <FormError message={error} />
        <div><label className="label" htmlFor="name">Nombre</label><input className="input" id="name" name="name" autoComplete="name" required /></div>
        <div><label className="label" htmlFor="email">Email</label><input className="input" id="email" name="email" type="email" autoComplete="email" required /></div>
        <div><label className="label" htmlFor="password">Contraseña</label><input className="input" id="password" name="password" type="password" autoComplete="new-password" minLength={8} required /></div>
        <button className="btn-gold mt-2">Crear cuenta</button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">¿Ya tienes cuenta? <Link href="/login" className="font-semibold text-gold underline-offset-4 hover:underline">Inicia sesión</Link></p>
    </main>
  );
}
