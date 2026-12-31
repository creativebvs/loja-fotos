export type EventRecord = {
  id: string;
  slug: string;
  title: string;
  description: string;
  event_date: string;
  location: string;
  cover_preview_key: string | null;
  price_single: number;
  price_tier5: number;
  price_tier10: number;
  price_full_package: number;
  is_published: boolean;
  created_at: string;
};

export type PhotoRecord = {
  id: string;
  event_id: string;
  filename: string;
  original_key: string;
  preview_key: string;
  width: number | null;
  height: number | null;
  sort_order: number;
  created_at: string;
};

export type PublicEventSummary = EventRecord & {
  photo_count: number;
  cover_url: string;
};

export type PublicPhoto = {
  id: string;
  event_id: string;
  filename: string;
  preview_url: string;
  width: number | null;
  height: number | null;
  sort_order: number;
};

export type PublicEventDetail = PublicEventSummary & {
  photos: PublicPhoto[];
};

export type OrderStatus = "pending" | "paid" | "expired" | "cancelled";

export type OrderRecord = {
  id: string;
  access_token: string;
  event_id: string;
  customer_name: string;
  customer_email: string;
  customer_whatsapp: string;
  is_full_package: boolean;
  photo_count: number;
  unit_price: number;
  total_amount: number;
  status: OrderStatus;
  payment_provider: string;
  provider_charge_id: string | null;
  pix_copy_paste: string | null;
  checkout_url: string | null;
  infinitepay_slug: string | null;
  transaction_nsu: string | null;
  capture_method: string | null;
  receipt_url: string | null;
  paid_at: string | null;
  created_at: string;
};

export type AdminOrderView = OrderRecord & {
  event_title: string;
  event_slug: string;
};

export type PricingCalculation = {
  quantity: number;
  baseUnitPrice: number;
  appliedUnitPrice: number;
  subtotal: number;
  tierTotal: number;
  finalTotal: number;
  savings: number;
  isFullPackageBest: boolean;
  shouldRecommendFullPackage: boolean;
  progressPercent: number;
  missingForNextTier: number;
  incentiveText: string;
  activeTierLabel: string | null;
};

export const STORE_CONTACT = {
  brand: "Creative Fotos",
  company: "Creative Marketing Digital",
  cnpj: "68.560.057/0001-89",
  email: "creativebvs@gmail.com",
  whatsappDisplay: "(91) 98621-2063",
  whatsappUrl: "https://wa.me/5591986212063",
  location: "Breves, Pará — Brasil",
} as const;
