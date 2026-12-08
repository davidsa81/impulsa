"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/app", label: "Inicio", icon: <path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" /> },
  { href: "/app/piloto", label: "Piloto", icon: <path d="M13 2L4 14h7l-1 8 9-12h-7z" /> },
  { href: "/app/dms", label: "DMs", icon: <path d="M4 5h16v11H8l-4 4z" /> },
  { href: "/app/analitica", label: "Analítica", icon: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /> },
  { href: "/app/cuentas", label: "Cuentas", icon: <><circle cx="12" cy="8" r="4" /><path d="M4 21c1-4 4-6 8-6s7 2 8 6" /></> },
];

export function Nav() {
  const path = usePathname();
  const active = (href: string) => (href === "/app" ? path === "/app" : path.startsWith(href));
  return (
    <>
      {ITEMS.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={active(item.href) ? "page" : undefined}
          className={`group flex min-h-11 flex-1 flex-col items-center justify-center gap-1 rounded-xl text-[11px] md:flex-none md:flex-row md:justify-start md:gap-3 md:px-3 md:text-sm ${
            active(item.href) ? "font-bold text-gold md:bg-surface-2 md:shadow-[inset_2px_0_0_var(--color-gold)]" : "text-muted hover:bg-surface-2/60 hover:text-text"
          }`}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className="transition-transform duration-200 group-hover:scale-110">{item.icon}</svg>
          {item.label}
        </Link>
      ))}
    </>
  );
}
