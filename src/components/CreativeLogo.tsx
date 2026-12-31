"use client";

import { useState } from "react";

type CreativeLogoProps = {
  variant?: "gold" | "white";
  className?: string;
};

export function CreativeLogo({
  variant = "gold",
  className = "",
}: CreativeLogoProps) {
  const [imgError, setImgError] = useState(false);

  const src =
    variant === "white"
      ? "/logo-creative-white.png"
      : "/logo-creative-gold.png";

  if (imgError) {
    return (
      <span
        className={`font-display inline-flex items-baseline text-2xl font-extrabold tracking-tight text-[#f4f7f6] ${className}`}
      >
        <span>Creative</span>
        <span className="text-[#ffb730]">.</span>
      </span>
    );
  }

  return (
    <img
      src={src}
      alt="Creative Fotos"
      onError={() => setImgError(true)}
      className={`h-8 w-auto object-contain md:h-9 ${className}`}
    />
  );
}
