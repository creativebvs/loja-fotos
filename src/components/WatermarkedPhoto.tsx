"use client";

import type { PublicPhoto } from "@/lib/types";

type WatermarkedPhotoProps = {
  photo: PublicPhoto;
  className?: string;
  imgClassName?: string;
  showWatermarkOverlay?: boolean;
};

export function WatermarkedPhoto({
  photo,
  className = "",
  imgClassName = "",
  showWatermarkOverlay = false,
}: WatermarkedPhotoProps) {
  const prevent = (e: React.SyntheticEvent) => {
    e.preventDefault();
  };

  return (
    <div
      className={`protected-media relative overflow-hidden bg-[#0f2429] ${className}`}
      onContextMenu={prevent}
      onDragStart={prevent}
    >
      <img
        src={photo.preview_url}
        alt={photo.filename}
        loading="lazy"
        draggable={false}
        onContextMenu={prevent}
        onDragStart={prevent}
        className={`h-full w-full object-cover object-top select-none ${imgClassName}`}
      />

      {showWatermarkOverlay && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden select-none"
        >
          <div className="absolute -inset-1/2 flex rotate-[-28deg] flex-col items-center justify-center gap-12 pt-16">
            {Array.from({ length: 6 }).map((_, rowIdx) => (
              <div
                key={rowIdx}
                className={`flex items-center gap-10 whitespace-nowrap ${
                  rowIdx % 2 === 0 ? "-translate-x-8" : "translate-x-8"
                }`}
              >
                {Array.from({ length: 3 }).map((__, colIdx) => (
                  <span
                    key={colIdx}
                    className="text-xs font-bold tracking-[0.18em] text-white/25 uppercase"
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
