"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  Check,
  Images,
  MapPin,
  Plus,
  ShoppingBag,
} from "lucide-react";
import type { PublicEventDetail } from "@/lib/types";
import { calculateEventPricing, formatBRL, formatDateBR } from "@/lib/pricing";
import { WatermarkedPhoto } from "./WatermarkedPhoto";
import { LightboxModal } from "./LightboxModal";
import { CheckoutPixModal } from "./CheckoutPixModal";

export function EventGalleryClient({ event }: { event: PublicEventDetail }) {
  const isDemoMode = event.id.startsWith("00000000-");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [forceFullPackage, setForceFullPackage] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const effectiveSelectedIds = useMemo(() => {
    if (forceFullPackage) return event.photos.map((p) => p.id);
    const valid = new Set(event.photos.map((p) => p.id));
    return selectedIds.filter((id) => valid.has(id));
  }, [event.photos, forceFullPackage, selectedIds]);

  const effectiveIdSet = useMemo(
    () => new Set(effectiveSelectedIds),
    [effectiveSelectedIds]
  );

  const selectedPhotos = useMemo(
    () => event.photos.filter((p) => effectiveIdSet.has(p.id)),
    [event.photos, effectiveIdSet]
  );

  const pricing = useMemo(
    () =>
      calculateEventPricing(
        {
          price_single: event.price_single,
          price_tier5: event.price_tier5,
          price_tier10: event.price_tier10,
          price_full_package: event.price_full_package,
          totalPhotos: event.photos.length,
        },
        selectedIds.length,
        forceFullPackage
      ),
    [event, selectedIds.length, forceFullPackage]
  );

  function togglePhoto(photoId: string) {
    if (forceFullPackage) {
      setForceFullPackage(false);
      setSelectedIds(
        event.photos.map((p) => p.id).filter((id) => id !== photoId)
      );
      return;
    }

    setSelectedIds((prev) =>
      prev.includes(photoId)
        ? prev.filter((id) => id !== photoId)
        : [...prev, photoId]
    );
  }

  function handleTakeFullPackage() {
    setForceFullPackage(true);
    setSelectedIds(event.photos.map((p) => p.id));
  }

  function handleClearSelection() {
    setForceFullPackage(false);
    setSelectedIds([]);
  }

  return (
    <main className={pricing.quantity > 0 ? "pb-36 lg:pb-16" : "pb-16"}>
      {/* Cabeçalho claro do evento */}
      <section className="border-b border-[#E2E8F0] bg-[#FFFFFF]">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#475569] no-underline hover:text-[#0F172A]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Voltar para eventos</span>
          </Link>

          <h1 className="font-display mt-4 text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-4xl">
            {event.title}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#475569]">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-[#0f2429]" />
              <span>{formatDateBR(event.event_date)}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-[#0f2429]" />
              <span>{event.location}</span>
            </span>
            <span className="tabular-nums inline-flex items-center gap-1.5">
              <Images className="h-4 w-4 text-[#0f2429]" />
              <span>{event.photos.length} fotos disponíveis</span>
            </span>
          </div>

          {event.description && (
            <p className="mt-3 max-w-3xl text-base leading-relaxed text-[#475569]">
              {event.description}
            </p>
          )}
        </div>
      </section>

      {/* Faixa horizontal de desconto progressivo */}
      <section className="border-b border-[#E2E8F0] bg-[#F8FAFC]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3.5 text-sm text-[#0F172A] sm:px-6 lg:px-8">
          <span className="tabular-nums">
            1 a 4 fotos: <strong>{formatBRL(event.price_single)}</strong> cada
          </span>
          <span className="hidden text-[#CBD5E1] sm:inline">·</span>
          <span className="tabular-nums">
            5 a 9: <strong>{formatBRL(event.price_tier5)}</strong> cada
          </span>
          <span className="hidden text-[#CBD5E1] sm:inline">·</span>
          <span className="tabular-nums">
            10+: <strong>{formatBRL(event.price_tier10)}</strong> cada
          </span>
          {event.price_full_package > 0 && (
            <>
              <span className="hidden text-[#CBD5E1] sm:inline">·</span>
              <span className="tabular-nums font-semibold text-[#0f2429]">
                Pacote completo: {formatBRL(event.price_full_package)}
              </span>
            </>
          )}
        </div>
      </section>

      {/* Grade + Resumo lateral no desktop */}
      <section className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        {/* Aviso 1 toque para pacote completo quando >= 80% */}
        {pricing.shouldRecommendFullPackage && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4 border-2 border-[#ffb730] bg-[#F8FAFC] p-4">
            <div className="text-sm text-[#0F172A]">
              <p className="font-bold">O Pacote Completo compensa mais agora</p>
              <p className="text-[#475569]">
                O melhor preço é aplicado automaticamente. Leve todas as{" "}
                {event.photos.length} fotos do evento por{" "}
                <strong className="tabular-nums text-[#0F172A]">
                  {formatBRL(event.price_full_package)}
                </strong>
                .
              </p>
            </div>
            <button
              type="button"
              onClick={handleTakeFullPackage}
              className="inline-flex h-12 cursor-pointer items-center bg-[#ffb730] px-5 text-sm font-bold text-[#0a1a1e] hover:bg-[#e5a122]"
            >
              Trocar para Pacote Completo (todas as fotos por{" "}
              {formatBRL(event.price_full_package)})
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_340px]">
          <div>
            {event.photos.length === 0 ? (
              <div className="border border-[#E2E8F0] bg-[#F8FAFC] p-12 text-center">
                <p className="font-display text-xl font-bold text-[#0F172A]">
                  As fotos deste evento ainda estão sendo enviadas.
                </p>
                <p className="mt-2 text-sm text-[#475569]">
                  Volte em breve para conferir a galeria completa.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4 lg:gap-4">
                {event.photos.map((photo, index) => {
                  const isSelected = effectiveIdSet.has(photo.id);
                  return (
                    <article
                      key={photo.id}
                      className={`group relative overflow-hidden bg-[#0f2429] transition-all ${
                        isSelected ? "ring-[3px] ring-[#0f2429] ring-inset" : ""
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setLightboxIndex(index)}
                        className="block aspect-[4/5] w-full cursor-pointer text-left"
                        aria-label={`Ampliar foto ${index + 1}: ${photo.filename}`}
                      >
                        <WatermarkedPhoto
                          photo={photo}
                          showWatermarkOverlay={isDemoMode}
                          className="h-full w-full"
                          imgClassName="object-cover object-top"
                        />
                      </button>

                      {/* Alvo de toque 44x44px para seleção rápida */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          togglePhoto(photo.id);
                        }}
                        aria-pressed={isSelected}
                        aria-label={
                          isSelected
                            ? `Selecionada — remover ${photo.filename}`
                            : `Selecionar ${photo.filename}`
                        }
                        className="absolute top-1.5 right-1.5 z-10 flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center"
                      >
                        {isSelected ? (
                          <span className="inline-flex h-9 w-9 items-center justify-center bg-[#ffb730] text-[#0a1a1e]">
                            <Check className="h-5 w-5" strokeWidth={3} />
                          </span>
                        ) : (
                          <span className="inline-flex h-9 w-9 items-center justify-center border border-white/80 bg-[#0f2429]/80 text-[#f4f7f6] hover:border-[#ffb730] hover:bg-[#0f2429]">
                            <Plus className="h-5 w-5" strokeWidth={2.5} />
                          </span>
                        )}
                      </button>

                      {isSelected && (
                        <div className="pointer-events-none absolute right-2 bottom-2 left-2 flex items-center justify-center gap-1.5 bg-[#ffb730] px-2 py-1 text-xs font-bold text-[#0a1a1e]">
                          <Check className="h-3.5 w-3.5" strokeWidth={3} />
                          <span>Selecionada</span>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          {/* Resumo lateral no desktop */}
          <aside className="hidden lg:block">
            <div className="sticky top-24 space-y-4 border border-[#E2E8F0] bg-[#F8FAFC] p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#0F172A]">
                    {pricing.quantity === 0
                      ? "Seu carrinho"
                      : pricing.isFullPackageBest
                        ? `Pacote Completo (${pricing.quantity})`
                        : `${pricing.quantity} ${
                            pricing.quantity === 1 ? "foto" : "fotos"
                          }`}
                  </h2>
                  <p className="text-sm text-[#475569]">
                    Desconto aplicado automaticamente.
                  </p>
                </div>
                {pricing.quantity > 0 && (
                  <button
                    type="button"
                    onClick={handleClearSelection}
                    className="cursor-pointer text-sm font-medium text-[#475569] underline hover:text-[#0F172A]"
                  >
                    Limpar
                  </button>
                )}
              </div>

              {/* Barra de progresso */}
              <div className="space-y-2 border border-[#E2E8F0] bg-white p-3.5">
                <p className="text-sm font-medium text-[#0F172A]">
                  {pricing.incentiveText}
                </p>
                <div className="h-2 w-full bg-[#E2E8F0]">
                  <div
                    className="h-full bg-[#ffb730] transition-all duration-300"
                    style={{ width: `${pricing.progressPercent}%` }}
                  />
                </div>
              </div>

              {/* Valores */}
              <div className="space-y-2 border-t border-[#E2E8F0] pt-3 text-sm">
                <div className="flex items-center justify-between text-[#475569]">
                  <span>Preço por foto</span>
                  <span className="tabular-nums font-semibold text-[#0F172A]">
                    {formatBRL(pricing.appliedUnitPrice)}
                  </span>
                </div>
                {pricing.savings > 0 && (
                  <div className="flex items-center justify-between text-emerald-700">
                    <span>Economia</span>
                    <span className="tabular-nums font-semibold">
                      - {formatBRL(pricing.savings)}
                    </span>
                  </div>
                )}
                <div className="flex items-baseline justify-between border-t border-[#E2E8F0] pt-3">
                  <span className="text-base font-bold text-[#0F172A]">Total</span>
                  <span className="font-display tabular-nums text-2xl font-extrabold text-[#0F172A]">
                    {formatBRL(pricing.finalTotal)}
                  </span>
                </div>
              </div>

              {event.price_full_package > 0 &&
                event.photos.length > 0 &&
                !pricing.isFullPackageBest && (
                  <button
                    type="button"
                    onClick={handleTakeFullPackage}
                    className="flex h-11 w-full cursor-pointer items-center justify-center border border-[#0f2429] bg-white px-4 text-sm font-semibold text-[#0f2429] hover:bg-[#0f2429] hover:text-[#f4f7f6]"
                  >
                    Levar pacote completo ({formatBRL(event.price_full_package)})
                  </button>
                )}

              <button
                type="button"
                disabled={pricing.quantity === 0}
                onClick={() => setCheckoutOpen(true)}
                className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 bg-[#ffb730] px-5 text-base font-bold text-[#0a1a1e] transition-colors hover:bg-[#e5a122] disabled:cursor-not-allowed disabled:bg-[#E2E8F0] disabled:text-[#64748B]"
              >
                <ShoppingBag className="h-5 w-5" />
                <span>Revisar e pagar</span>
              </button>
            </div>
          </aside>
        </div>
      </section>

      {/* Barra fixa inferior Mobile */}
      {pricing.quantity > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#214750] bg-[#0f2429] px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] text-[#f4f7f6] lg:hidden">
          <div className="mx-auto max-w-2xl space-y-2">
            <div className="h-1.5 w-full bg-[#214750]">
              <div
                className="h-full bg-[#ffb730] transition-all duration-300"
                style={{ width: `${pricing.progressPercent}%` }}
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="tabular-nums text-sm font-bold text-[#f4f7f6]">
                  {pricing.quantity}{" "}
                  {pricing.quantity === 1 ? "foto" : "fotos"} ·{" "}
                  {formatBRL(pricing.finalTotal)}
                </p>
                <p className="truncate text-xs text-[#8ba2a7]">
                  {pricing.incentiveText}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setCheckoutOpen(true)}
                className="inline-flex h-12 shrink-0 cursor-pointer items-center justify-center bg-[#ffb730] px-5 text-sm font-bold text-[#0a1a1e] hover:bg-[#e5a122]"
              >
                Revisar e pagar
              </button>
            </div>
          </div>
        </div>
      )}

      <LightboxModal
        photos={event.photos}
        activeIndex={lightboxIndex}
        selectedIds={effectiveIdSet}
        isDemoMode={isDemoMode}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
        onToggleSelect={togglePhoto}
      />

      <CheckoutPixModal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        event={event}
        selectedPhotos={selectedPhotos}
        pricing={pricing}
      />
    </main>
  );
}
