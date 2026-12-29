"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Camera, Lock, Store } from "lucide-react";

export function Header() {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");

  return (
    <header className="sticky top-0 z-40 border-b border-[#EAE5DC] bg-[#FAF8F5]/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group flex items-center gap-3 text-[#151414] no-underline"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#18181B] text-[#B88B3E] transition-transform duration-200 group-hover:scale-105">
            <Camera className="h-4.5 w-4.5" strokeWidth={1.9} />
          </span>
          <div className="flex flex-col leading-none">
            <span className="font-serif text-lg font-semibold tracking-tight text-[#151414] sm:text-xl">
              Creative Fotos
            </span>
            <span className="mt-0.5 text-[10px] font-medium tracking-[0.18em] text-[#66615A] uppercase">
              Breves · PA
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-2 sm:gap-3">
          {isAdmin ? (
            <Link
              href="/"
              className="inline-flex h-9 items-center gap-2 rounded-full border border-[#D8D1C4] bg-white px-4 text-xs font-semibold text-[#151414] no-underline transition-colors hover:border-[#18181B] hover:bg-[#18181B] hover:text-[#FAF8F5]"
            >
              <Store className="h-3.5 w-3.5" />
              <span>Ver Loja</span>
            </Link>
          ) : (
            <Link
              href="/admin"
              className="inline-flex h-9 items-center gap-2 rounded-full border border-[#E0D9CD] bg-white/80 px-3.5 text-xs font-medium text-[#66615A] no-underline transition-colors hover:border-[#B88B3E] hover:text-[#151414] sm:px-4"
            >
              <Lock className="h-3.5 w-3.5 text-[#B88B3E]" />
              <span className="hidden sm:inline">Área do Fotógrafo</span>
              <span className="sm:hidden">Admin</span>
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
