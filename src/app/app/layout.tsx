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
      <aside className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-surface/85 backdrop-blur-xl md:sticky md:bg-surface/60 md:top-0 md:h-dvh md:w-60 md:shrink-0 md:border-t-0 md:border-r">
        <div className="hidden px-5 pt-6 md:block"><Logo size={32} /></div>
        <Link href="/app/cuentas" className="mx-3 mt-6 mb-6 hidden items-center gap-3 rounded-xl border border-line bg-ink/40 p-2.5 hover:border-[#45455c] hover:bg-surface-2 md:flex">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-violet to-violet-soft font-display text-sm font-bold text-white">{brand.name.charAt(0).toUpperCase()}</span>
          <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{brand.name}</span><span className="block truncate text-xs text-muted">Marca activa</span></span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-muted" aria-hidden="true"><path d="m8 9 4-4 4 4M8 15l4 4 4-4" /></svg>
        </Link>
        <nav aria-label="Principal" className="flex px-1 pt-2 pb-5 md:flex-col md:gap-1 md:px-3 md:py-0">
          <Nav />
        </nav>
        <div className="absolute inset-x-3 bottom-5 hidden flex-col gap-2 md:flex">
          <Link href="/app/planes" className="rounded-xl border border-violet/30 bg-gradient-to-br from-violet-tint to-transparent px-3 py-2.5 text-sm hover:border-violet-soft/60 hover:shadow-[0_10px_30px_-14px_rgb(91_61_245/0.7)]">
            <span className="block text-xs font-bold tracking-wide text-gold">PLAN {plan(user.plan).name.toUpperCase()}</span>
            <span className="text-muted">Ver planes →</span>
          </Link>
          <form action={logout}><button className="w-full cursor-pointer rounded-xl px-3 py-2 text-left text-sm text-muted hover:bg-surface-2 hover:text-text">Cerrar sesión</button></form>
        </div>
      </aside>
      <main className="mx-auto w-full max-w-3xl px-5 pt-6 pb-32 md:px-10 md:pt-10 md:pb-12">
        <div className="mb-5 flex items-center justify-between md:hidden">
          <Logo size={28} />
          <span className="ml-auto mr-2 truncate text-xs text-muted">{brand.name}</span>
          <Link href="/app/planes" className="chip bg-violet-tint text-violet-soft hover:brightness-125">{plan(user.plan).name}</Link>
        </div>
        
        {children}
      </main>
    </div>
  );
}
