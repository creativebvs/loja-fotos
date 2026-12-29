"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  Check,
  ChevronUp,
  Images,
  MapPin,
  Maximize2,
  Plus,
  ShoppingBag,
  Sparkles,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { useStore } from "./StoreProvider";
import { calculatePricing, formatBRL, formatDateBR, sortTiers } from "@/lib/pricing";
import { WatermarkedPhoto } from "./WatermarkedPhoto";
import { LightboxModal } from "./LightboxModal";
import { CheckoutPixModal } from "./CheckoutPixModal";

export function EventGalleryClient({ slug }: { slug: string }) {
  const { getEventBySlug, hydrated } = useStore();
  const event = getEventBySlug(slug);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [forceFullPackage, setForceFullPackage] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [mobileCartOpen, setMobileCartOpen] = useState(false);

  const selectedIdSet = useMemo(() => new Set(selectedIds), [selectedIds]);

  const effectiveSelectedIds = useMemo(() => {
    if (!event) return [];
    if (forceFullPackage) return event.photos.map((p) => p.id);
    return selectedIds.filter((id) => event.photos.some((p) => p.id === id));
  }, [event, forceFullPackage, selectedIds]);

  const effectiveIdSet = useMemo(
    () => new Set(effectiveSelectedIds),
    [effectiveSelectedIds]
  );

  const selectedPhotos = useMemo(() => {
    if (!event) return [];
    return event.photos.filter((p) => effectiveIdSet.has(p.id));
  }, [event, effectiveIdSet]);

  const pricing = useMemo(() => {
    if (!event) return null;
    return calculatePricing(event, selectedIds.length, forceFullPackage);
  }, [event, selectedIds.length, forceFullPackage]);

  if (!hydrated) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-20 text-center sm:px-6 lg:px-8">
        <p className="text-sm text-[#66615A]">Carregando galeria do evento...</p>
      </main>
    );
  }

  if (!event || !pricing) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
        <p className="text-xs font-semibold tracking-[0.18em] text-[#B88B3E] uppercase">
          Galeria não encontrada
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-[#151414]">
          Este evento não está disponível.
        </h1>
        <p className="mt-3 text-sm text-[#66615A]">
          Ele pode ter sido removido ou o link pode estar incorreto.
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex h-11 items-center gap-2 rounded-full bg-[#18181B] px-6 text-sm font-semibold text-[#FAF8F5] no-underline hover:bg-[#27272A]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Voltar para os eventos</span>
        </Link>
      </main>
    );
  }

  const sortedTiers = sortTiers(event.tiers);

  function togglePhoto(photoId: string) {
    if (forceFullPackage && event) {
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
    if (!event) return;
    setForceFullPackage(true);
    setSelectedIds(event.photos.map((p) => p.id));
  }

  function handleClearSelection() {
    setForceFullPackage(false);
    setSelectedIds([]);
    setMobileCartOpen(false);
  }

  function handleOrderCompleted() {
    // Mantém seleção até fechar o modal para o usuário baixar as fotos
  }

  const CartSummaryContent = (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.16em] text-[#B88B3E] uppercase">
            Seu carrinho
          </p>
          <h3 className="mt-0.5 font-serif text-xl font-semibold text-[#151414]">
            {pricing.quantity === 0
              ? "Nenhuma foto ainda"
              : pricing.isFullPackageBest
                ? `Pacote Completo (${pricing.quantity})`
                : `${pricing.quantity} ${
                    pricing.quantity === 1 ? "foto" : "fotos"
                  }`}
          </h3>
        </div>

        {pricing.quantity > 0 && (
          <button
            type="button"
            onClick={handleClearSelection}
            className="inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium text-[#66615A] transition-colors hover:bg-[#F5EFE4] hover:text-[#151414]"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Limpar</span>
          </button>
        )}
      </div>

      {/* Barra de incentivo dinâmica */}
      <div className="rounded-xl border border-[#EAE5DC] bg-[#FAF8F5] p-3.5">
        <div className="flex items-start gap-2 text-xs leading-relaxed font-medium text-[#151414]">
          <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B88B3E]" />
          <span>{pricing.incentiveText}</span>
        </div>
        <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#EAE5DC]">
          <div
            className="h-full rounded-full bg-[#B88B3E] transition-all duration-300"
            style={{ width: `${pricing.progressPercent}%` }}
          />
        </div>
      </div>

      {/* Valores */}
      <div className="space-y-2 border-t border-[#EAE5DC] pt-3.5 text-sm">
        <div className="flex items-center justify-between text-[#66615A]">
          <span>Valor unitário atual</span>
          <span className="font-semibold text-[#151414]">
            {formatBRL(pricing.appliedUnitPrice)}
            {pricing.appliedUnitPrice < pricing.baseUnitPrice && (
              <span className="ml-1.5 text-xs font-normal text-[#9A938A] line-through">
                {formatBRL(pricing.baseUnitPrice)}
              </span>
            )}
          </span>
        </div>

        {pricing.savings > 0 && (
          <div className="flex items-center justify-between text-emerald-700">
            <span className="inline-flex items-center gap-1 font-medium">
              <Tag className="h-3.5 w-3.5" />
              <span>Sua economia</span>
            </span>
            <span className="font-semibold">
              - {formatBRL(pricing.savings)}
            </span>
          </div>
        )}

        <div className="flex items-baseline justify-between border-t border-[#EAE5DC] pt-3">
          <span className="text-sm font-semibold text-[#151414]">Total</span>
          <span className="font-serif text-2xl font-bold text-[#151414]">
            {formatBRL(pricing.finalTotal)}
          </span>
        </div>
      </div>

      {/* Botão 1 clique Pacote Completo */}
      {event.fullPackagePrice > 0 &&
        event.photos.length > 0 &&
        !pricing.isFullPackageSelected && (
          <button
            type="button"
            onClick={handleTakeFullPackage}
            className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border px-4 py-2.5 text-xs font-semibold transition-all ${
              pricing.shouldRecommendFullPackage || pricing.isFullPackageBest
                ? "border-[#B88B3E] bg-[#F5EFE4] text-[#7D5B20] hover:bg-[#EDE2CE]"
                : "border-[#DDD6C9] bg-white text-[#151414] hover:border-[#B88B3E] hover:bg-[#F5EFE4]/60"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 text-[#B88B3E]" />
            <span>
              Levar pacote completo ({event.photos.length} fotos ·{" "}
              {formatBRL(event.fullPackagePrice)})
            </span>
          </button>
        )}

      {/* Botão Finalizar */}
      <button
        type="button"
        disabled={pricing.quantity === 0}
        onClick={() => {
          setMobileCartOpen(false);
          setCheckoutOpen(true);
        }}
        className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#18181B] px-5 text-sm font-semibold text-[#FAF8F5] transition-colors hover:bg-[#27272A] disabled:cursor-not-allowed disabled:bg-[#D8D1C4] disabled:text-[#66615A]"
      >
        <ShoppingBag className="h-4 w-4 text-[#B88B3E]" />
        <span>
          {pricing.quantity === 0
            ? "Selecione ao menos 1 foto"
            : `Finalizar com Pix · ${formatBRL(pricing.finalTotal)}`}
        </span>
      </button>
    </div>
  );

  return (
    <main className="pb-28 lg:pb-12">
      {/* Capa editorial do evento */}
      <section className="relative overflow-hidden bg-[#18181B] text-[#FAF8F5]">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-40"
          style={{ backgroundImage: `url("${event.coverUrl}")` }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#18181B] via-[#18181B]/72 to-[#18181B]/45" />

        <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E5DFD5] no-underline transition-colors hover:text-[#B88B3E]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Todos os eventos</span>
          </Link>

          <div className="mt-6 max-w-3xl">
            <p className="text-[11px] font-semibold tracking-[0.22em] text-[#B88B3E] uppercase">
              Galeria Oficial
            </p>
            <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#FAF8F5] sm:text-5xl">
              {event.name}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#E2DDD4]">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-[#B88B3E]" />
                <span>{formatDateBR(event.date)}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-[#B88B3E]" />
                <span>{event.location}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Images className="h-4 w-4 text-[#B88B3E]" />
                <span>{event.photos.length} fotos disponíveis</span>
              </span>
            </div>

            {event.description && (
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#CFC9BE]">
                {event.description}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Faixa de preços e pacotes */}
      <section className="border-b border-[#EAE5DC] bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-5 gap-y-2 px-4 py-3.5 text-center text-xs sm:px-6 sm:text-sm lg:px-8">
          <span className="font-medium text-[#151414]">
            Foto avulsa:{" "}
            <strong className="text-[#151414]">
              {formatBRL(event.unitPrice)}
            </strong>
          </span>

          {sortedTiers.map((tier) => (
            <span
              key={tier.minQty}
              className="flex items-center gap-5 text-[#66615A]"
            >
              <span className="hidden text-[#D8D1C4] sm:inline">|</span>
              <span>
                A partir de{" "}
                <strong className="text-[#151414]">{tier.minQty} fotos</strong>:{" "}
                <strong className="text-[#9E732B]">
                  {formatBRL(tier.unitPrice)}
                </strong>{" "}
                cada
              </span>
            </span>
          ))}

          {event.fullPackagePrice > 0 && (
            <span className="flex items-center gap-5 text-[#66615A]">
              <span className="hidden text-[#D8D1C4] sm:inline">|</span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5EFE4] px-3 py-1 text-xs font-semibold text-[#7D5B20]">
                <Sparkles className="h-3.5 w-3.5 text-[#B88B3E]" />
                <span>
                  Pacote Completo: {formatBRL(event.fullPackagePrice)}
                </span>
              </span>
            </span>
          )}
        </div>
      </section>

      {/* Conteúdo principal: grade + sidebar carrinho */}
      <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#151414] sm:text-2xl">
              Escolha suas fotos
            </h2>
            <p className="text-xs text-[#66615A]">
              Clique na foto para ampliar ou use o botão rápido para selecionar.
            </p>
          </div>

          {event.photos.length > 0 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleTakeFullPackage}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#E0D9CD] bg-white px-3.5 text-xs font-semibold text-[#151414] transition-colors hover:border-[#B88B3E] hover:bg-[#F5EFE4]"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#B88B3E]" />
                <span>Selecionar todas ({event.photos.length})</span>
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_340px]">
          {/* Grade de fotos */}
          <div>
            {event.photos.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#D8D1C4] bg-white p-12 text-center">
                <Images className="mx-auto h-10 w-10 text-[#B88B3E]" />
                <h3 className="mt-3 font-serif text-xl font-semibold text-[#151414]">
                  As fotos ainda estão sendo enviadas
                </h3>
                <p className="mt-1 text-sm text-[#66615A]">
                  Acesse a{" "}
                  <Link href="/admin" className="font-semibold text-[#B88B3E]">
                    Área do Fotógrafo
                  </Link>{" "}
                  para subir imagens com marca d&apos;água.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
                {event.photos.map((photo, index) => {
                  const isSelected = effectiveIdSet.has(photo.id);

                  return (
                    <article
                      key={photo.id}
                      className={`group overflow-hidden rounded-2xl border bg-white transition-all duration-200 ${
                        isSelected
                          ? "border-[#B88B3E] shadow-md ring-2 ring-[#B88B3E]/30"
                          : "border-[#EAE5DC] hover:border-[#D3CBBF] hover:shadow-sm"
                      }`}
                    >
                      <div className="relative aspect-[4/3] w-full overflow-hidden">
                        <button
                          type="button"
                          onClick={() => setLightboxIndex(index)}
                          className="block h-full w-full cursor-pointer text-left"
                          aria-label={`Ampliar foto ${photo.number}`}
                        >
                          <WatermarkedPhoto
                            photo={photo}
                            className="h-full w-full"
                            imgClassName="transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                        </button>

                        {/* Número da foto */}
                        <span className="pointer-events-none absolute top-2.5 left-2.5 rounded-full bg-[#18181B]/72 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-[#FAF8F5] backdrop-blur">
                          #{photo.number}
                        </span>

                        {/* Botão ampliar */}
                        <button
                          type="button"
                          onClick={() => setLightboxIndex(index)}
                          aria-label={`Ampliar ${photo.title}`}
                          className="absolute top-2.5 right-2.5 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#18181B]/68 text-[#FAF8F5] opacity-90 backdrop-blur transition-all hover:bg-[#18181B] sm:opacity-0 sm:group-hover:opacity-100"
                        >
                          <Maximize2 className="h-3.5 w-3.5" />
                        </button>

                        {/* Indicador selecionado */}
                        {isSelected && (
                          <span className="pointer-events-none absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-[#B88B3E] px-2.5 py-0.5 text-[10px] font-bold text-white shadow">
                            <Check className="h-3 w-3" strokeWidth={3} />
                            <span>No carrinho</span>
                          </span>
                        )}
                      </div>

                      <div className="flex flex-col gap-2 p-2.5 sm:p-3">
                        <p className="truncate text-xs font-medium text-[#151414]">
                          {photo.title}
                        </p>

                        <button
                          type="button"
                          onClick={() => togglePhoto(photo.id)}
                          className={`inline-flex h-9 w-full cursor-pointer items-center justify-center gap-1.5 rounded-full text-xs font-semibold transition-colors ${
                            isSelected
                              ? "bg-[#B88B3E] text-white hover:bg-[#A17730]"
                              : "bg-[#18181B] text-[#FAF8F5] hover:bg-[#27272A]"
                          }`}
                        >
                          {isSelected ? (
                            <>
                              <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                              <span>Selecionada</span>
                            </>
                          ) : (
                            <>
                              <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
                              <span>Selecionar</span>
                            </>
                          )}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          {/* Sidebar fixa desktop */}
          <aside className="hidden lg:block">
            <div className="sticky top-24 rounded-2xl border border-[#EAE5DC] bg-white p-5 shadow-xs">
              {CartSummaryContent}
            </div>
          </aside>
        </div>
      </section>

      {/* Barra fixa inferior Mobile */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#EAE5DC] bg-[#FAF8F5]/96 px-4 py-3 shadow-[0_-8px_24px_rgba(21,20,20,0.08)] backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-2xl items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileCartOpen(true)}
            className="flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-2 rounded-full border border-[#E0D9CD] bg-white px-3.5 py-2 text-left"
          >
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-[#66615A]">
                {pricing.quantity === 0
                  ? "Carrinho vazio"
                  : `${pricing.quantity} ${
                      pricing.quantity === 1 ? "foto" : "fotos"
                    } · ${formatBRL(pricing.appliedUnitPrice)}/un`}
              </p>
              <p className="truncate text-sm font-bold text-[#151414]">
                {formatBRL(pricing.finalTotal)}
                {pricing.savings > 0 && (
                  <span className="ml-1.5 text-[11px] font-semibold text-emerald-700">
                    -{formatBRL(pricing.savings)}
                  </span>
                )}
              </p>
            </div>
            <ChevronUp className="h-4 w-4 shrink-0 text-[#66615A]" />
          </button>

          <button
            type="button"
            disabled={pricing.quantity === 0}
            onClick={() => setCheckoutOpen(true)}
            className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#18181B] px-5 text-xs font-semibold text-[#FAF8F5] disabled:cursor-not-allowed disabled:bg-[#D8D1C4] disabled:text-[#66615A]"
          >
            Pagar Pix
          </button>
        </div>
      </div>

      {/* Drawer Mobile do Carrinho */}
      {mobileCartOpen && (
        <div
          className="fixed inset-0 z-40 flex items-end bg-[#151414]/60 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileCartOpen(false)}
        >
          <div
            className="w-full rounded-t-3xl border-t border-[#EAE5DC] bg-white p-5 pb-7 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex justify-end">
              <button
                type="button"
                onClick={() => setMobileCartOpen(false)}
                aria-label="Fechar resumo do carrinho"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#F5EFE4] text-[#151414]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {CartSummaryContent}
          </div>
        </div>
      )}

      {/* Lightbox */}
      <LightboxModal
        photos={event.photos}
        activeIndex={lightboxIndex}
        selectedIds={selectedIdSet.size === effectiveIdSet.size ? selectedIdSet : effectiveIdSet}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
        onToggleSelect={togglePhoto}
      />

      {/* Modal Checkout Pix */}
      <CheckoutPixModal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        event={event}
        selectedPhotos={selectedPhotos}
        pricing={pricing}
        onOrderCompleted={handleOrderCompleted}
      />
    </main>
  );
}
