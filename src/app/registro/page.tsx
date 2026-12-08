import Link from "next/link";
import { register } from "../auth-actions";
import { AuthShell } from "@/components/AuthShell";
import { FormError } from "@/components/FormError";
import { SubmitButton } from "@/components/SubmitButton";

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <AuthShell
      title="Crea tu cuenta"
      subtitle="Gratis y sin tarjeta. En 2 minutos estás dentro."
      footer={<>¿Ya tienes cuenta? <Link href="/login" className="font-semibold text-gold underline-offset-4 hover:underline">Inicia sesión</Link></>}
    >
      <form action={register} className="flex flex-col gap-4">
        <FormError message={error} />
        <div><label className="label" htmlFor="name">Nombre</label><input className="input" id="name" name="name" autoComplete="name" placeholder="Tu nombre" required /></div>
        <div><label className="label" htmlFor="email">Email</label><input className="input" id="email" name="email" type="email" autoComplete="email" placeholder="tu@email.com" required /></div>
        <div><label className="label" htmlFor="password">Contraseña</label><input className="input" id="password" name="password" type="password" autoComplete="new-password" minLength={8} placeholder="Mínimo 8 caracteres" required /></div>
        <SubmitButton className="btn-gold mt-2 min-h-12" pendingText="Creando tu cuenta…">Crear cuenta</SubmitButton>
      </form>
    </AuthShell>
  );
}
