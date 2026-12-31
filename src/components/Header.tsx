"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Lock, Store } from "lucide-react";
import { CreativeLogo } from "./CreativeLogo";

export function Header() {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");

  return (
    <header className="sticky top-0 z-40 border-b border-[#214750] bg-[#0f2429]">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-3 text-[#f4f7f6] no-underline focus-visible:outline-2 focus-visible:outline-[#ffb730] focus-visible:outline-offset-4"
        >
          <CreativeLogo variant="gold" />
          <span className="hidden border-l border-[#214750] pl-3 text-sm font-medium text-[#8ba2a7] sm:inline">
            Fotos de Eventos
          </span>
        </Link>

        <nav className="flex items-center gap-3">
          {isAdmin ? (
            <Link
              href="/"
              className="inline-flex min-h-[40px] items-center gap-2 border border-[#214750] bg-[#142e34] px-4 text-sm font-semibold text-[#f4f7f6] no-underline transition-colors hover:border-[#ffb730]"
            >
              <Store className="h-4 w-4 text-[#ffb730]" />
              <span>Ver Loja</span>
            </Link>
          ) : (
            <Link
              href="/admin"
              className="inline-flex min-h-[40px] items-center gap-2 border border-[#214750] bg-[#142e34] px-3.5 text-sm font-medium text-[#f4f7f6] no-underline transition-colors hover:border-[#ffb730] hover:text-[#ffb730]"
            >
              <Lock className="h-4 w-4 text-[#ffb730]" />
              <span className="hidden sm:inline">Área do Fotógrafo</span>
              <span className="sm:hidden">Admin</span>
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
