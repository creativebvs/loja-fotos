"use client";

import { useEffect } from "react";
import { Check, ChevronLeft, ChevronRight, Plus, X } from "lucide-react";
import type { PublicPhoto } from "@/lib/types";
import { WatermarkedPhoto } from "./WatermarkedPhoto";

type LightboxModalProps = {
  photos: PublicPhoto[];
  activeIndex: number | null;
  selectedIds: Set<string>;
  isDemoMode: boolean;
  onClose: () => void;
  onChangeIndex: (nextIndex: number) => void;
  onToggleSelect: (photoId: string) => void;
};

export function LightboxModal({
  photos,
  activeIndex,
  selectedIds,
  isDemoMode,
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
      aria-label={`Prévia ampliada de ${current.filename}`}
      className="fixed inset-0 z-50 flex flex-col bg-black/95 p-3 sm:p-6"
      onClick={onClose}
    >
      {/* Barra superior */}
      <div
        className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 pb-3 text-[#f4f7f6]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-w-0">
          <p className="tabular-nums text-sm font-medium text-[#ffb730]">
            Foto {activeIndex + 1} de {photos.length}
          </p>
          <p className="truncate text-sm text-[#8ba2a7]">{current.filename}</p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="inline-flex h-12 shrink-0 cursor-pointer items-center gap-2 border border-[#214750] bg-[#0f2429] px-4 text-sm font-semibold text-[#f4f7f6] transition-colors hover:border-[#ffb730]"
        >
          <X className="h-5 w-5" />
          <span>Fechar</span>
        </button>
      </div>

      {/* Área da imagem */}
      <div className="relative mx-auto flex min-h-0 w-full max-w-6xl flex-1 items-center justify-center">
        {photos.length > 1 && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onChangeIndex((activeIndex - 1 + photos.length) % photos.length);
            }}
            aria-label="Foto anterior"
            className="absolute left-0 z-10 inline-flex h-12 w-12 cursor-pointer items-center justify-center border border-[#214750] bg-[#0f2429] text-[#f4f7f6] transition-colors hover:border-[#ffb730] sm:left-2"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
        )}

        <div
          className="relative flex max-h-[72vh] max-w-full items-center justify-center overflow-hidden border border-[#214750] bg-[#0a181c]"
          onClick={(e) => e.stopPropagation()}
        >
          <WatermarkedPhoto
            photo={current}
            showWatermarkOverlay={isDemoMode}
            className="max-h-[72vh] w-auto max-w-[92vw] sm:max-w-[78vw]"
            imgClassName="max-h-[72vh] w-auto object-contain object-center"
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
            className="absolute right-0 z-10 inline-flex h-12 w-12 cursor-pointer items-center justify-center border border-[#214750] bg-[#0f2429] text-[#f4f7f6] transition-colors hover:border-[#ffb730] sm:right-2"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        )}
      </div>

      {/* Barra inferior */}
      <div
        className="mx-auto mt-4 flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 border border-[#214750] bg-[#0f2429] px-4 py-3 text-[#f4f7f6]"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="text-sm text-[#8ba2a7]">
          Prévia protegida. Arquivo original em alta resolução liberado após o
          Pix.
        </p>

        <button
          type="button"
          onClick={() => onToggleSelect(current.id)}
          className={`inline-flex h-12 min-w-[200px] cursor-pointer items-center justify-center gap-2 px-6 text-base font-bold transition-colors ${
            isSelected
              ? "bg-[#ffb730] text-[#0a1a1e] hover:bg-[#e5a122]"
              : "border border-[#ffb730] bg-transparent text-[#ffb730] hover:bg-[#ffb730] hover:text-[#0a1a1e]"
          }`}
        >
          {isSelected ? (
            <>
              <Check className="h-5 w-5" strokeWidth={2.5} />
              <span>Foto selecionada</span>
            </>
          ) : (
            <>
              <Plus className="h-5 w-5" strokeWidth={2.5} />
              <span>Selecionar foto</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
