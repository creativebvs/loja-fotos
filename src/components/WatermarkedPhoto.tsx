"use client";

import type { EventPhoto } from "@/lib/types";

type WatermarkedPhotoProps = {
  photo: EventPhoto;
  className?: string;
  imgClassName?: string;
  showWatermarkOverlay?: boolean;
};

/**
 * Renderiza a prévia da foto com proteção contra clique direito/arrastar
 * e marca d'água diagonal translúcida "CREATIVE MARKETING DIGITAL".
 * Para fotos enviadas pelo painel /admin (já com marca d'água gravada nos pixels),
 * mantém um overlay bem sutil adicional apenas como reforço visual.
 */
export function WatermarkedPhoto({
  photo,
  className = "",
  imgClassName = "",
  showWatermarkOverlay = true,
}: WatermarkedPhotoProps) {
  const prevent = (e: React.SyntheticEvent) => {
    e.preventDefault();
  };

  return (
    <div
      className={`protected-media relative overflow-hidden bg-[#18181B] ${className}`}
      onContextMenu={prevent}
      onDragStart={prevent}
    >
      <img
        src={photo.previewUrl}
        alt={`Foto ${photo.number} — ${photo.title}`}
        draggable={false}
        onContextMenu={prevent}
        onDragStart={prevent}
        className={`h-full w-full object-cover select-none ${imgClassName}`}
      />

      {showWatermarkOverlay && !photo.hasBakedWatermark && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden select-none"
        >
          <div className="absolute -inset-1/2 flex rotate-[-30deg] flex-col items-center justify-center gap-7 sm:gap-9">
            {Array.from({ length: 7 }).map((_, rowIdx) => (
              <div
                key={rowIdx}
                className={`flex items-center gap-8 whitespace-nowrap ${
                  rowIdx % 2 === 0 ? "-translate-x-6" : "translate-x-8"
                }`}
              >
                {Array.from({ length: 4 }).map((__, colIdx) => (
                  <span
                    key={colIdx}
                    className="text-[10px] font-bold tracking-[0.22em] text-white/38 uppercase sm:text-[11px]"
                    style={{
                      textShadow: "0 1px 4px rgba(0, 0, 0, 0.35)",
                    }}
                  >
                    CREATIVE MARKETING DIGITAL
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
