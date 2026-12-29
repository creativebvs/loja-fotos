"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { INITIAL_EVENTS, INITIAL_ORDERS } from "@/data/mock-store";
import type { EventPhoto, Order, PhotoEvent, PriceTier } from "@/lib/types";
import { generateSimulatedPixCode } from "@/lib/watermark";
import { slugify, sortTiers } from "@/lib/pricing";

const STORAGE_EVENTS_KEY = "creative_fotos_events_v1";
const STORAGE_ORDERS_KEY = "creative_fotos_orders_v1";

type EventInput = {
  name: string;
  slug: string;
  date: string;
  location: string;
  description: string;
  coverUrl?: string;
  unitPrice: number;
  tiers: PriceTier[];
  fullPackagePrice: number;
};

type CreateOrderInput = {
  eventId: string;
  customerName: string;
  customerWhatsapp: string;
  customerEmail: string;
  photoIds: string[];
  isFullPackage: boolean;
  unitPriceApplied: number;
  subtotal: number;
  discountAmount: number;
  total: number;
};

type StoreContextValue = {
  events: PhotoEvent[];
  orders: Order[];
  hydrated: boolean;
  storageWarning: string | null;
  getEventBySlug: (slug: string) => PhotoEvent | undefined;
  createEvent: (input: EventInput) => PhotoEvent;
  updateEvent: (id: string, input: Partial<EventInput>) => void;
  deleteEvent: (id: string) => void;
  addPhotosToEvent: (eventId: string, newPhotos: EventPhoto[]) => void;
  removePhotoFromEvent: (eventId: string, photoId: string) => void;
  createOrder: (input: CreateOrderInput) => Order;
  markOrderPaid: (orderId: string) => void;
  resetDemoData: () => void;
};

const StoreContext = createContext<StoreContextValue | null>(null);

function makeFallbackCover(name: string): string {
  const safeName = name
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .slice(0, 42);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" width="1200" height="800">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#18181B"/>
        <stop offset="100%" stop-color="#332719"/>
      </linearGradient>
    </defs>
    <rect width="1200" height="800" fill="url(#g)"/>
    <rect x="38" y="38" width="1124" height="724" fill="none" stroke="#B88B3E" stroke-opacity="0.35" stroke-width="1.5"/>
    <text x="600" y="370" text-anchor="middle" fill="#B88B3E" font-family="Arial, sans-serif" font-size="18" letter-spacing="6">CREATIVE FOTOS</text>
    <text x="600" y="438" text-anchor="middle" fill="#FAF8F5" font-family="Georgia, serif" font-size="48">${safeName}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [events, setEvents] = useState<PhotoEvent[]>(INITIAL_EVENTS);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [hydrated, setHydrated] = useState(false);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);

  useEffect(() => {
    try {
      const savedEvents = window.localStorage.getItem(STORAGE_EVENTS_KEY);
      const savedOrders = window.localStorage.getItem(STORAGE_ORDERS_KEY);
      if (savedEvents) {
        const parsed = JSON.parse(savedEvents);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setEvents(parsed);
        }
      }
      if (savedOrders) {
        const parsed = JSON.parse(savedOrders);
        if (Array.isArray(parsed)) {
          setOrders(parsed);
        }
      }
    } catch {
      // Mantém dados iniciais de demonstração se localStorage não estiver disponível
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_EVENTS_KEY, JSON.stringify(events));
      setStorageWarning(null);
    } catch {
      setStorageWarning(
        "As alterações continuam ativas nesta sessão em memória (o limite do navegador para salvar fotos locais foi atingido)."
      );
    }
  }, [events, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(orders));
    } catch {
      // Ignora erro de quota
    }
  }, [orders, hydrated]);

  const getEventBySlug = useCallback(
    (slug: string) => events.find((e) => e.slug === slug),
    [events]
  );

  const createEvent = useCallback(
    (input: EventInput): PhotoEvent => {
      const cleanSlug = slugify(input.slug || input.name) || `evento-${Date.now()}`;
      const uniqueSlug = events.some((e) => e.slug === cleanSlug)
        ? `${cleanSlug}-${Math.floor(Math.random() * 900 + 100)}`
        : cleanSlug;

      const newEvent: PhotoEvent = {
        id: `evt-${Date.now()}`,
        slug: uniqueSlug,
        name: input.name.trim(),
        date: input.date,
        location: input.location.trim(),
        description: input.description.trim(),
        coverUrl: input.coverUrl?.trim() || makeFallbackCover(input.name),
        unitPrice: Number(input.unitPrice) || 15,
        tiers: sortTiers(input.tiers),
        fullPackagePrice: Number(input.fullPackagePrice) || 0,
        photos: [],
        createdAt: new Date().toISOString(),
      };

      setEvents((prev) => [newEvent, ...prev]);
      return newEvent;
    },
    [events]
  );

  const updateEvent = useCallback((id: string, input: Partial<EventInput>) => {
    setEvents((prev) =>
      prev.map((event) => {
        if (event.id !== id) return event;
        return {
          ...event,
          name: input.name !== undefined ? input.name.trim() : event.name,
          slug:
            input.slug !== undefined
              ? slugify(input.slug) || event.slug
              : event.slug,
          date: input.date !== undefined ? input.date : event.date,
          location:
            input.location !== undefined
              ? input.location.trim()
              : event.location,
          description:
            input.description !== undefined
              ? input.description.trim()
              : event.description,
          coverUrl:
            input.coverUrl !== undefined && input.coverUrl.trim()
              ? input.coverUrl.trim()
              : event.coverUrl,
          unitPrice:
            input.unitPrice !== undefined
              ? Number(input.unitPrice) || event.unitPrice
              : event.unitPrice,
          tiers:
            input.tiers !== undefined ? sortTiers(input.tiers) : event.tiers,
          fullPackagePrice:
            input.fullPackagePrice !== undefined
              ? Number(input.fullPackagePrice) || 0
              : event.fullPackagePrice,
        };
      })
    );
  }, []);

  const deleteEvent = useCallback((id: string) => {
    setEvents((prev) => prev.filter((event) => event.id !== id));
  }, []);

  const addPhotosToEvent = useCallback(
    (eventId: string, newPhotos: EventPhoto[]) => {
      setEvents((prev) =>
        prev.map((event) => {
          if (event.id !== eventId) return event;
          const updatedPhotos = [...event.photos, ...newPhotos];
          const nextCover =
            event.photos.length === 0 && newPhotos[0]
              ? newPhotos[0].previewUrl
              : event.coverUrl;
          return {
            ...event,
            coverUrl: nextCover,
            photos: updatedPhotos,
          };
        })
      );
    },
    []
  );

  const removePhotoFromEvent = useCallback(
    (eventId: string, photoId: string) => {
      setEvents((prev) =>
        prev.map((event) => {
          if (event.id !== eventId) return event;
          return {
            ...event,
            photos: event.photos.filter((photo) => photo.id !== photoId),
          };
        })
      );
    },
    []
  );

  const createOrder = useCallback(
    (input: CreateOrderInput): Order => {
      const event = events.find((e) => e.id === input.eventId);
      const orderNumber = 1001 + orders.length;
      const orderId = `CF-${new Date().getFullYear()}-${orderNumber}`;
      const newOrder: Order = {
        id: orderId,
        eventId: input.eventId,
        eventSlug: event?.slug || "",
        eventName: event?.name || "Evento",
        customerName: input.customerName.trim(),
        customerWhatsapp: input.customerWhatsapp.trim(),
        customerEmail: input.customerEmail.trim(),
        photoIds: input.photoIds,
        photoCount: input.photoIds.length,
        isFullPackage: input.isFullPackage,
        unitPriceApplied: input.unitPriceApplied,
        subtotal: input.subtotal,
        discountAmount: input.discountAmount,
        total: input.total,
        status: "pending",
        pixCode: generateSimulatedPixCode(orderId, input.total),
        createdAt: new Date().toISOString(),
      };

      setOrders((prev) => [newOrder, ...prev]);
      return newOrder;
    },
    [events, orders.length]
  );

  const markOrderPaid = useCallback((orderId: string) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId
          ? {
              ...order,
              status: "paid",
              paidAt: new Date().toISOString(),
            }
          : order
      )
    );
  }, []);

  const resetDemoData = useCallback(() => {
    setEvents(INITIAL_EVENTS);
    setOrders(INITIAL_ORDERS);
    setStorageWarning(null);
    try {
      window.localStorage.removeItem(STORAGE_EVENTS_KEY);
      window.localStorage.removeItem(STORAGE_ORDERS_KEY);
    } catch {
      // ignora
    }
  }, []);

  const value = useMemo<StoreContextValue>(
    () => ({
      events,
      orders,
      hydrated,
      storageWarning,
      getEventBySlug,
      createEvent,
      updateEvent,
      deleteEvent,
      addPhotosToEvent,
      removePhotoFromEvent,
      createOrder,
      markOrderPaid,
      resetDemoData,
    }),
    [
      events,
      orders,
      hydrated,
      storageWarning,
      getEventBySlug,
      createEvent,
      updateEvent,
      deleteEvent,
      addPhotosToEvent,
      removePhotoFromEvent,
      createOrder,
      markOrderPaid,
      resetDemoData,
    ]
  );

  return (
    <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore deve ser usado dentro de StoreProvider.");
  }
  return ctx;
}
