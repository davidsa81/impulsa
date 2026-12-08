import Link from "next/link";
import { requireBrand } from "@/lib/auth";
import { plan } from "@/lib/plans";
import { logout } from "../auth-actions";
import { Nav } from "@/components/Nav";
import { Logo } from "@/components/Logo";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, brand } = await requireBrand();
  return (
    <div className="md:flex">
      <aside className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-surface md:sticky md:top-0 md:h-dvh md:w-60 md:shrink-0 md:border-t-0 md:border-r">
        <div className="hidden px-5 pt-6 pb-8 md:block"><Logo size={32} /></div>
        <nav aria-label="Principal" className="flex px-1 pt-2 pb-5 md:flex-col md:gap-1 md:px-3 md:py-0">
          <Nav />
        </nav>
        <div className="absolute inset-x-3 bottom-5 hidden flex-col gap-2 md:flex">
          <Link href="/app/planes" className="rounded-xl border border-line px-3 py-2.5 text-sm hover:border-violet-soft/50 hover:bg-violet-tint">
            <span className="block text-xs font-bold tracking-wide text-gold">PLAN {plan(user.plan).name.toUpperCase()}</span>
            <span className="text-muted">Ver planes</span>
          </Link>
          <form action={logout}><button className="w-full cursor-pointer rounded-xl px-3 py-2 text-left text-sm text-muted hover:bg-surface-2 hover:text-text">Cerrar sesión</button></form>
        </div>
      </aside>
      <main className="mx-auto w-full max-w-3xl px-5 pt-6 pb-32 md:px-10 md:pt-10 md:pb-12">
        <div className="mb-5 flex items-center justify-between md:hidden">
          <Logo size={28} />
          <Link href="/app/planes" className="chip bg-violet-tint text-violet-soft hover:brightness-125">{plan(user.plan).name}</Link>
        </div>
        <p className="sr-only">Marca activa: {brand.name}</p>
        {children}
      </main>
    </div>
  );
}
