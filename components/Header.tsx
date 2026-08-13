"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCartCount, usePosStore } from "@/lib/store";
import { useMounted } from "@/lib/useMounted";

const NAV = [
  { href: "/", label: "Catálogo", testId: "nav-catalog-link" },
  { href: "/cart", label: "Carrito", testId: "nav-cart-link" },
  { href: "/admin", label: "Admin", testId: "nav-admin-link" },
];

export function Header() {
  const pathname = usePathname();
  const mounted = useMounted();
  const count = useCartCount();
  const user = usePosStore((state) => state.user);
  const logout = usePosStore((state) => state.logout);

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
        <Link
          href="/"
          className="text-lg font-semibold text-brand-700"
          data-testid="app-logo"
        >
          LD POS
        </Link>

        <nav className="flex items-center gap-3 text-sm">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              data-testid={item.testId}
              className={
                pathname === item.href
                  ? "font-semibold text-brand-700"
                  : "text-slate-600 hover:text-brand-600"
              }
            >
              {item.label}
              {item.href === "/cart" ? (
                <span
                  data-testid="cart-badge"
                  className="ml-1 inline-block min-w-6 rounded-full bg-brand-500 px-1.5 text-center text-xs font-semibold text-white"
                >
                  {mounted ? count : 0}
                </span>
              ) : null}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-3 text-sm">
          {mounted && user ? (
            <>
              <span data-testid="session-user" className="text-slate-600">
                {user.name} ({user.role})
              </span>
              <button
                type="button"
                onClick={logout}
                data-testid="logout-btn"
                className="rounded border border-slate-300 px-2 py-1 text-slate-600 hover:bg-slate-50"
              >
                Salir
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="rounded border border-slate-300 px-2 py-1 text-slate-600 hover:bg-slate-50"
            >
              Ingresar
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
