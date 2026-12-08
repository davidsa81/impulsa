import Link from "next/link";
import { login } from "../auth-actions";
import { AuthShell } from "@/components/AuthShell";
import { FormError } from "@/components/FormError";
import { SubmitButton } from "@/components/SubmitButton";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <AuthShell
      title="Bienvenido de nuevo"
      subtitle="Entra para ver cómo van tus redes."
      footer={<>¿No tienes cuenta? <Link href="/registro" className="font-semibold text-gold underline-offset-4 hover:underline">Créala gratis</Link></>}
    >
      <form action={login} className="flex flex-col gap-4">
        <FormError message={error} />
        <div><label className="label" htmlFor="email">Email</label><input className="input" id="email" name="email" type="email" autoComplete="email" placeholder="tu@email.com" required /></div>
        <div><label className="label" htmlFor="password">Contraseña</label><input className="input" id="password" name="password" type="password" autoComplete="current-password" required /></div>
        <SubmitButton className="btn-gold mt-2 min-h-12" pendingText="Entrando…">Entrar</SubmitButton>
      </form>
    </AuthShell>
  );
}
