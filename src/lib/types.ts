export type PriceTier = {
  minQty: number;
  unitPrice: number;
};

export type EventPhoto = {
  id: string;
  number: string;
  title: string;
  /** Imagem de prévia com marca d'água (exibida na galeria pública) */
  previewUrl: string;
  /** Imagem limpa para download simulado após pagamento aprovado */
  downloadUrl: string;
  aspectRatio?: "landscape" | "portrait" | "square";
  uploadedAt?: string;
  hasBakedWatermark?: boolean;
};

export type PhotoEvent = {
  id: string;
  slug: string;
  name: string;
  date: string;
  location: string;
  description: string;
  coverUrl: string;
  unitPrice: number;
  tiers: PriceTier[];
  fullPackagePrice: number;
  photos: EventPhoto[];
  createdAt: string;
};

export type OrderStatus = "pending" | "paid";

export type Order = {
  id: string;
  eventId: string;
  eventSlug: string;
  eventName: string;
  customerName: string;
  customerWhatsapp: string;
  customerEmail: string;
  photoIds: string[];
  photoCount: number;
  isFullPackage: boolean;
  unitPriceApplied: number;
  subtotal: number;
  discountAmount: number;
  total: number;
  status: OrderStatus;
  pixCode: string;
  createdAt: string;
  paidAt?: string;
};

export type PricingSummary = {
  quantity: number;
  baseUnitPrice: number;
  appliedUnitPrice: number;
  subtotal: number;
  tierTotal: number;
  finalTotal: number;
  isFullPackageBest: boolean;
  isFullPackageSelected: boolean;
  savings: number;
  activeTier: PriceTier | null;
  nextTier: PriceTier | null;
  missingForNextTier: number;
  progressPercent: number;
  incentiveText: string;
  shouldRecommendFullPackage: boolean;
};
