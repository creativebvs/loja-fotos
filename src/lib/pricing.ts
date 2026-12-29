import type { PhotoEvent, PriceTier, PricingSummary } from "./types";

export function formatBRL(value: number): string {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export function formatDateBR(isoDate: string): string {
  if (!isoDate) return "";
  const parts = isoDate.split("-");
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

export function sortTiers(tiers: PriceTier[]): PriceTier[] {
  return [...tiers]
    .filter((t) => t.minQty > 0 && t.unitPrice > 0)
    .sort((a, b) => a.minQty - b.minQty);
}

export function getLowestUnitPrice(event: PhotoEvent): number {
  const validTiers = sortTiers(event.tiers);
  const candidates = [event.unitPrice, ...validTiers.map((t) => t.unitPrice)];
  if (event.photos.length > 0 && event.fullPackagePrice > 0) {
    candidates.push(event.fullPackagePrice / event.photos.length);
  }
  return Math.min(...candidates.filter((v) => v > 0));
}

export function calculatePricing(
  event: PhotoEvent,
  selectedCount: number,
  forceFullPackage = false
): PricingSummary {
  const totalPhotos = event.photos.length;
  const sortedTiers = sortTiers(event.tiers);
  const baseUnitPrice = event.unitPrice;
  const quantity = forceFullPackage ? totalPhotos : selectedCount;

  if (quantity <= 0) {
    const firstTier = sortedTiers[0] ?? null;
    return {
      quantity: 0,
      baseUnitPrice,
      appliedUnitPrice: baseUnitPrice,
      subtotal: 0,
      tierTotal: 0,
      finalTotal: 0,
      isFullPackageBest: false,
      isFullPackageSelected: false,
      savings: 0,
      activeTier: null,
      nextTier: firstTier,
      missingForNextTier: firstTier ? firstTier.minQty : 0,
      progressPercent: 0,
      incentiveText: firstTier
        ? `Selecione ${firstTier.minQty} fotos para pagar ${formatBRL(firstTier.unitPrice)} em cada!`
        : "Selecione suas fotos favoritas para continuar.",
      shouldRecommendFullPackage: false,
    };
  }

  let activeTier: PriceTier | null = null;
  let nextTier: PriceTier | null = null;

  for (const tier of sortedTiers) {
    if (quantity >= tier.minQty) {
      activeTier = tier;
    } else if (!nextTier) {
      nextTier = tier;
    }
  }

  const appliedUnitPrice = activeTier ? activeTier.unitPrice : baseUnitPrice;
  const subtotal = quantity * baseUnitPrice;
  const tierTotal = quantity * appliedUnitPrice;

  const hasFullPackage = event.fullPackagePrice > 0 && totalPhotos > 0;
  const isFullPackageBest =
    hasFullPackage &&
    (forceFullPackage ||
      quantity === totalPhotos ||
      tierTotal >= event.fullPackagePrice);

  const finalTotal = isFullPackageBest ? event.fullPackagePrice : tierTotal;
  const effectiveUnitPrice =
    isFullPackageBest && quantity > 0 ? finalTotal / quantity : appliedUnitPrice;
  const savings = Math.max(0, subtotal - finalTotal);

  const shouldRecommendFullPackage =
    hasFullPackage &&
    !forceFullPackage &&
    quantity < totalPhotos &&
    tierTotal >= event.fullPackagePrice * 0.75;

  let progressPercent = 100;
  let missingForNextTier = 0;
  let incentiveText = "";

  if (isFullPackageBest) {
    progressPercent = 100;
    incentiveText =
      quantity < totalPhotos
        ? `Pelo mesmo valor (${formatBRL(event.fullPackagePrice)}), leve todas as ${totalPhotos} fotos do evento!`
        : `Pacote completo ativado! Você economiza ${formatBRL(savings)}.`;
  } else if (nextTier) {
    missingForNextTier = nextTier.minQty - quantity;
    const prevMin = activeTier ? activeTier.minQty : 0;
    const span = Math.max(1, nextTier.minQty - prevMin);
    progressPercent = Math.min(
      99,
      Math.max(8, Math.round(((quantity - prevMin) / span) * 100))
    );
    incentiveText =
      missingForNextTier === 1
        ? `Falta 1 foto para pagar ${formatBRL(nextTier.unitPrice)} em cada!`
        : `Faltam ${missingForNextTier} fotos para pagar ${formatBRL(nextTier.unitPrice)} em cada!`;
  } else if (hasFullPackage && quantity < totalPhotos) {
    const diff = event.fullPackagePrice - tierTotal;
    progressPercent = Math.min(
      95,
      Math.round((tierTotal / event.fullPackagePrice) * 100)
    );
    incentiveText = `Por apenas mais ${formatBRL(diff)}, leve o Pacote Completo com todas as ${totalPhotos} fotos!`;
  } else {
    progressPercent = 100;
    incentiveText = activeTier
      ? `Melhor faixa aplicada: ${formatBRL(activeTier.unitPrice)} por foto!`
      : "Ótima escolha! Suas fotos estão prontas.";
  }

  return {
    quantity,
    baseUnitPrice,
    appliedUnitPrice: effectiveUnitPrice,
    subtotal,
    tierTotal,
    finalTotal,
    isFullPackageBest,
    isFullPackageSelected: forceFullPackage || quantity === totalPhotos,
    savings,
    activeTier,
    nextTier,
    missingForNextTier,
    progressPercent,
    incentiveText,
    shouldRecommendFullPackage,
  };
}
