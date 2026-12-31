import type { PricingCalculation } from "./types";

export type EventPricingConfig = {
  price_single: number;
  price_tier5: number;
  price_tier10: number;
  price_full_package: number;
  totalPhotos: number;
};

export function formatBRL(value: number): string {
  const num = Number.isFinite(value) ? value : 0;
  return num.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export function formatDateBR(isoDate: string): string {
  if (!isoDate) return "";
  const clean = isoDate.slice(0, 10);
  const parts = clean.split("-");
  if (parts.length !== 3) return isoDate;
  const [year, month, day] = parts;
  return `${day}/${month}/${year}`;
}

export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getLowestUnitPrice(config: {
  price_single: number;
  price_tier5: number;
  price_tier10: number;
  price_full_package: number;
  totalPhotos?: number;
}): number {
  const values = [config.price_single, config.price_tier5, config.price_tier10]
    .map((v) => Number(v))
    .filter((v) => v > 0);
  if (config.totalPhotos && config.totalPhotos > 0 && config.price_full_package > 0) {
    values.push(Number(config.price_full_package) / config.totalPhotos);
  }
  return values.length > 0 ? Math.min(...values) : Number(config.price_single) || 15;
}

export function calculateEventPricing(
  config: EventPricingConfig,
  selectedCount: number,
  forceFullPackage = false
): PricingCalculation {
  const baseUnit = Number(config.price_single) || 15;
  const tier5 = Number(config.price_tier5) || baseUnit;
  const tier10 = Number(config.price_tier10) || tier5;
  const fullPkg = Number(config.price_full_package) || 0;
  const totalPhotos = Math.max(0, config.totalPhotos);

  const quantity = forceFullPackage ? totalPhotos : Math.max(0, selectedCount);

  if (quantity === 0) {
    return {
      quantity: 0,
      baseUnitPrice: baseUnit,
      appliedUnitPrice: baseUnit,
      subtotal: 0,
      tierTotal: 0,
      finalTotal: 0,
      savings: 0,
      isFullPackageBest: false,
      shouldRecommendFullPackage: false,
      progressPercent: 0,
      missingForNextTier: 5,
      incentiveText: `Selecione 5 fotos para pagar ${formatBRL(tier5)} cada.`,
      activeTierLabel: null,
    };
  }

  let appliedUnitPrice = baseUnit;
  let activeTierLabel: string | null = null;

  if (quantity >= 10 && tier10 > 0) {
    appliedUnitPrice = tier10;
    activeTierLabel = "Faixa 10+ fotos";
  } else if (quantity >= 5 && tier5 > 0) {
    appliedUnitPrice = tier5;
    activeTierLabel = "Faixa 5 a 9 fotos";
  }

  const subtotal = quantity * baseUnit;
  const tierTotal = quantity * appliedUnitPrice;
  const hasFullPackage = fullPkg > 0 && totalPhotos > 0;

  const isFullPackageBest =
    hasFullPackage &&
    (forceFullPackage || quantity >= totalPhotos || tierTotal >= fullPkg);

  const finalTotal = isFullPackageBest ? fullPkg : tierTotal;
  const effectiveUnitPrice =
    isFullPackageBest && quantity > 0 ? finalTotal / quantity : appliedUnitPrice;
  const savings = Math.max(0, subtotal - finalTotal);

  const shouldRecommendFullPackage =
    hasFullPackage &&
    !forceFullPackage &&
    quantity < totalPhotos &&
    tierTotal >= fullPkg * 0.8;

  let progressPercent = 100;
  let missingForNextTier = 0;
  let incentiveText = "";

  if (isFullPackageBest) {
    progressPercent = 100;
    incentiveText =
      quantity < totalPhotos
        ? `Melhor preço: leve todas as ${totalPhotos} fotos por ${formatBRL(fullPkg)}.`
        : `Pacote completo aplicado! Economia de ${formatBRL(savings)}.`;
  } else if (quantity < 5 && tier5 < baseUnit) {
    missingForNextTier = 5 - quantity;
    progressPercent = Math.max(12, Math.round((quantity / 5) * 100));
    incentiveText =
      missingForNextTier === 1
        ? `Falta 1 foto para pagar ${formatBRL(tier5)} cada.`
        : `Faltam ${missingForNextTier} fotos para pagar ${formatBRL(tier5)} cada.`;
  } else if (quantity < 10 && tier10 < appliedUnitPrice) {
    missingForNextTier = 10 - quantity;
    progressPercent = Math.max(15, Math.round(((quantity - 5) / 5) * 100));
    incentiveText =
      missingForNextTier === 1
        ? `Falta 1 foto para pagar ${formatBRL(tier10)} cada.`
        : `Faltam ${missingForNextTier} fotos para pagar ${formatBRL(tier10)} cada.`;
  } else if (shouldRecommendFullPackage) {
    progressPercent = Math.min(98, Math.round((tierTotal / fullPkg) * 100));
    incentiveText = `Por mais ${formatBRL(fullPkg - tierTotal)}, leve o Pacote Completo (${totalPhotos} fotos).`;
  } else {
    progressPercent = 100;
    incentiveText = activeTierLabel
      ? `${activeTierLabel} aplicada: ${formatBRL(appliedUnitPrice)} por foto.`
      : "Ótima escolha!";
  }

  return {
    quantity,
    baseUnitPrice: baseUnit,
    appliedUnitPrice: effectiveUnitPrice,
    subtotal,
    tierTotal,
    finalTotal,
    savings,
    isFullPackageBest,
    shouldRecommendFullPackage,
    progressPercent,
    missingForNextTier,
    incentiveText,
    activeTierLabel,
  };
}
