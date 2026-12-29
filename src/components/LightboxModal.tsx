"use client";

import { useEffect } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Plus,
  ShieldCheck,
  X,
} from "lucide-react";
import type { EventPhoto } from "@/lib/types";
import { WatermarkedPhoto } from "./WatermarkedPhoto";

type LightboxModalProps = {
  photos: EventPhoto[];
  activeIndex: number | null;
  selectedIds: Set<string>;
  onClose: () => void;
  onChangeIndex: (nextIndex: number) => void;
  onToggleSelect: (photoId: string) => void;
};

export function LightboxModal({
  photos,
  activeIndex,
  selectedIds,
  onClose,
  onChangeIndex,
  onToggleSelect,
}: LightboxModalProps) {
  const isOpen = activeIndex !== null && Boolean(photos[activeIndex]);
  const current = isOpen && activeIndex !== null ? photos[activeIndex] : null;

  useEffect(() => {
    if (!isOpen || activeIndex === null) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      } else if (event.key === "ArrowRight") {
        onChangeIndex((activeIndex! + 1) % photos.length);
      } else if (event.key === "ArrowLeft") {
        onChangeIndex((activeIndex! - 1 + photos.length) % photos.length);
      }
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, activeIndex, photos.length, onClose, onChangeIndex]);

  if (!isOpen || activeIndex === null || !current) return null;

  const isSelected = selectedIds.has(current.id);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Visualização da foto ${current.number}`}
      className="fixed inset-0 z-50 flex flex-col bg-[#151414]/94 p-3 backdrop-blur-sm sm:p-6"
      onClick={onClose}
    >
      {/* Barra superior */}
      <div
        className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 pb-3 text-[#FAF8F5]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-w-0">
          <p className="text-xs font-medium tracking-[0.16em] text-[#B88B3E] uppercase">
            Foto #{current.number} · {activeIndex + 1} de {photos.length}
          </p>
          <h3 className="truncate font-serif text-lg font-medium sm:text-xl">
            {current.title}
          </h3>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar visualização"
          className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/10 text-[#FAF8F5] transition-colors hover:bg-white/20"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Área central da foto */}
      <div className="relative mx-auto flex min-h-0 w-full max-w-6xl flex-1 items-center justify-center">
        {photos.length > 1 && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onChangeIndex((activeIndex - 1 + photos.length) % photos.length);
            }}
            aria-label="Foto anterior"
            className="absolute left-0 z-10 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-[#18181B]/75 text-[#FAF8F5] backdrop-blur transition-colors hover:border-[#B88B3E] hover:bg-[#18181B] sm:left-2"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        )}

        <div
          className="relative flex max-h-[72vh] max-w-full items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-[#18181B] shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          <WatermarkedPhoto
            photo={current}
            className="max-h-[72vh] w-auto max-w-[92vw] sm:max-w-[78vw]"
            imgClassName="max-h-[72vh] w-auto object-contain"
          />
        </div>

        {photos.length > 1 && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onChangeIndex((activeIndex + 1) % photos.length);
            }}
            aria-label="Próxima foto"
            className="absolute right-0 z-10 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-[#18181B]/75 text-[#FAF8F5] backdrop-blur transition-colors hover:border-[#B88B3E] hover:bg-[#18181B] sm:right-2"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Barra inferior */}
      <div
        className="mx-auto mt-4 flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#18181B]/90 px-4 py-3 text-[#FAF8F5]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 text-xs text-[#D6D1C7]">
          <ShieldCheck className="h-4 w-4 text-[#B88B3E]" />
          <span>
            Prévia protegida com marca d&apos;água. Arquivo limpo liberado após
            o Pix.
          </span>
        </div>

        <button
          type="button"
          onClick={() => onToggleSelect(current.id)}
          className={`inline-flex h-10 cursor-pointer items-center gap-2 rounded-full px-5 text-sm font-semibold transition-all ${
            isSelected
              ? "bg-[#B88B3E] text-white hover:bg-[#A17730]"
              : "bg-[#FAF8F5] text-[#151414] hover:bg-[#EAE5DC]"
          }`}
        >
          {isSelected ? (
            <>
              <Check className="h-4 w-4" strokeWidth={2.5} />
              <span>Selecionada</span>
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" strokeWidth={2.5} />
              <span>Selecionar esta foto</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
