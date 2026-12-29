"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  Images,
  MapPin,
  Pencil,
  Plus,
  RotateCcw,
  ShoppingBag,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { useStore } from "@/components/StoreProvider";
import { formatBRL, formatDateBR, slugify, sortTiers } from "@/lib/pricing";
import type { EventPhoto, PhotoEvent, PriceTier } from "@/lib/types";
import {
  generateWatermarkedPreview,
  type WatermarkedResult,
} from "@/lib/watermark";

type AdminTab = "events" | "upload" | "orders";

type EventFormState = {
  name: string;
  slug: string;
  date: string;
  location: string;
  description: string;
  unitPrice: string;
  fullPackagePrice: string;
  tiers: { minQty: string; unitPrice: string }[];
};

const EMPTY_FORM: EventFormState = {
  name: "",
  slug: "",
  date: new Date().toISOString().slice(0, 10),
  location: "Breves, PA",
  description: "",
  unitPrice: "15",
  fullPackagePrice: "120",
  tiers: [
    { minQty: "5", unitPrice: "12" },
    { minQty: "10", unitPrice: "10" },
  ],
};

const inputCls =
  "h-10 w-full rounded-xl border border-[#DCD5C9] bg-white px-3 text-sm text-[#151414] placeholder:text-[#9A938A] outline-none transition-colors focus:border-[#B88B3E] focus:ring-2 focus:ring-[#B88B3E]/20";

export default function AdminPage() {
  const {
    events,
    orders,
    storageWarning,
    createEvent,
    updateEvent,
    deleteEvent,
    addPhotosToEvent,
    removePhotoFromEvent,
    markOrderPaid,
    resetDemoData,
  } = useStore();

  const [activeTab, setActiveTab] = useState<AdminTab>("events");

  // Estado da aba Eventos
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [eventForm, setEventForm] = useState<EventFormState>(EMPTY_FORM);
  const [eventMessage, setEventMessage] = useState<string | null>(null);

  // Estado da aba Upload
  const [targetEventId, setTargetEventId] = useState<string>(
    events[0]?.id || ""
  );
  const [watermarkLabel, setWatermarkLabel] = useState("CREATIVE");
  const [processingUpload, setProcessingUpload] = useState(false);
  const [pendingPreviews, setPendingPreviews] = useState<WatermarkedResult[]>(
    []
  );
  const [uploadMessage, setUploadMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const selectedUploadEvent = useMemo(() => {
    return events.find((e) => e.id === targetEventId) || events[0] || null;
  }, [events, targetEventId]);

  const orderStats = useMemo(() => {
    const paidOrders = orders.filter((o) => o.status === "paid");
    const pendingOrders = orders.filter((o) => o.status === "pending");
    const revenue = paidOrders.reduce((acc, o) => acc + o.total, 0);
    return {
      total: orders.length,
      paid: paidOrders.length,
      pending: pendingOrders.length,
      revenue,
    };
  }, [orders]);

  function startCreateEvent() {
    setEditingEventId(null);
    setSlugTouched(false);
    setEventForm(EMPTY_FORM);
    setEventMessage(null);
  }

  function startEditEvent(event: PhotoEvent) {
    setEditingEventId(event.id);
    setSlugTouched(true);
    setEventForm({
      name: event.name,
      slug: event.slug,
      date: event.date,
      location: event.location,
      description: event.description,
      unitPrice: String(event.unitPrice),
      fullPackagePrice: String(event.fullPackagePrice),
      tiers:
        event.tiers.length > 0
          ? event.tiers.map((t) => ({
              minQty: String(t.minQty),
              unitPrice: String(t.unitPrice),
            }))
          : [{ minQty: "", unitPrice: "" }],
    });
    setEventMessage(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleAddTier() {
    setEventForm((prev) => ({
      ...prev,
      tiers: [...prev.tiers, { minQty: "", unitPrice: "" }],
    }));
  }

  function handleRemoveTier(idx: number) {
    setEventForm((prev) => ({
      ...prev,
      tiers: prev.tiers.filter((_, i) => i !== idx),
    }));
  }

  function handleSaveEvent(e: React.FormEvent) {
    e.preventDefault();
    if (!eventForm.name.trim()) {
      setEventMessage("Informe o nome do evento.");
      return;
    }

    const parsedTiers: PriceTier[] = eventForm.tiers
      .map((t) => ({
        minQty: Math.trunc(Number(t.minQty)),
        unitPrice: Number(t.unitPrice.replace(",", ".")),
      }))
      .filter((t) => t.minQty > 0 && t.unitPrice > 0);

    const payload = {
      name: eventForm.name,
      slug: eventForm.slug || slugify(eventForm.name),
      date: eventForm.date,
      location: eventForm.location,
      description: eventForm.description,
      unitPrice: Number(eventForm.unitPrice.replace(",", ".")) || 15,
      fullPackagePrice:
        Number(eventForm.fullPackagePrice.replace(",", ".")) || 0,
      tiers: sortTiers(parsedTiers),
    };

    if (editingEventId) {
      updateEvent(editingEventId, payload);
      setEventMessage("Evento atualizado com sucesso!");
    } else {
      const created = createEvent(payload);
      setTargetEventId(created.id);
      setEventMessage(`Evento "${created.name}" criado com sucesso!`);
    }

    setEditingEventId(null);
    setSlugTouched(false);
    setEventForm(EMPTY_FORM);
  }

  async function handleSelectFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setProcessingUpload(true);
    setUploadMessage(null);

    try {
      const generated: WatermarkedResult[] = [];
      for (const file of files) {
        if (!file.type.startsWith("image/")) continue;
        const result = await generateWatermarkedPreview(
          file,
          watermarkLabel.trim().toUpperCase() || "CREATIVE"
        );
        generated.push(result);
      }
      setPendingPreviews((prev) => [...prev, ...generated]);
      if (generated.length === 0) {
        setUploadMessage("Nenhuma imagem válida foi selecionada.");
      }
    } catch (err) {
      setUploadMessage(
        err instanceof Error
          ? err.message
          : "Erro ao gerar prévia com marca d'água."
      );
    } finally {
      setProcessingUpload(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  function handleConfirmAddPhotos() {
    if (!selectedUploadEvent || pendingPreviews.length === 0) return;

    const currentCount = selectedUploadEvent.photos.length;
    const newPhotos: EventPhoto[] = pendingPreviews.map((item, idx) => {
      const num = String(currentCount + idx + 1).padStart(2, "0");
      const cleanName = item.fileName.replace(/\.[^/.]+$/, "");
      return {
        id: `photo-${Date.now()}-${idx}`,
        number: num,
        title: cleanName || `Foto ${num}`,
        previewUrl: item.previewUrl,
        downloadUrl: item.originalUrl,
        aspectRatio: item.aspectRatio,
        uploadedAt: new Date().toISOString(),
        hasBakedWatermark: true,
      };
    });

    addPhotosToEvent(selectedUploadEvent.id, newPhotos);
    setPendingPreviews([]);
    setUploadMessage(
      `${newPhotos.length} ${
        newPhotos.length === 1
          ? "foto adicionada"
          : "fotos adicionadas"
      } ao evento "${selectedUploadEvent.name}" com marca d'água gravada nos pixels!`
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F5]">
      <Header />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        {/* Topo do painel */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#EAE5DC] pb-6">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.2em] text-[#B88B3E] uppercase">
              Área do Fotógrafo · Modo Demonstração
            </p>
            <h1 className="mt-1 font-serif text-3xl font-semibold text-[#151414] sm:text-4xl">
              Painel Creative Fotos
            </h1>
            <p className="mt-1 text-sm text-[#66615A]">
              Gerencie eventos, preços progressivos, uploads com marca d&apos;água
              e pedidos Pix.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              if (
                window.confirm(
                  "Restaurar os dados iniciais de demonstração? Eventos e pedidos de teste criados serão reiniciados."
                )
              ) {
                resetDemoData();
              }
            }}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#DCD5C9] bg-white px-3.5 text-xs font-medium text-[#66615A] transition-colors hover:border-[#18181B] hover:text-[#151414]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Restaurar demo</span>
          </button>
        </div>

        {storageWarning && (
          <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-900">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
            <span>{storageWarning}</span>
          </div>
        )}

        {/* Abas */}
        <div className="mt-6 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("events")}
            className={`inline-flex h-10 cursor-pointer items-center gap-2 rounded-full px-5 text-xs font-semibold transition-colors ${
              activeTab === "events"
                ? "bg-[#18181B] text-[#FAF8F5]"
                : "border border-[#E0D9CD] bg-white text-[#66615A] hover:text-[#151414]"
            }`}
          >
            <Calendar className="h-3.5 w-3.5 text-[#B88B3E]" />
            <span>Eventos ({events.length})</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (!targetEventId && events[0]) setTargetEventId(events[0].id);
              setActiveTab("upload");
            }}
            className={`inline-flex h-10 cursor-pointer items-center gap-2 rounded-full px-5 text-xs font-semibold transition-colors ${
              activeTab === "upload"
                ? "bg-[#18181B] text-[#FAF8F5]"
                : "border border-[#E0D9CD] bg-white text-[#66615A] hover:text-[#151414]"
            }`}
          >
            <Upload className="h-3.5 w-3.5 text-[#B88B3E]" />
            <span>Upload de Fotos</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("orders")}
            className={`inline-flex h-10 cursor-pointer items-center gap-2 rounded-full px-5 text-xs font-semibold transition-colors ${
              activeTab === "orders"
                ? "bg-[#18181B] text-[#FAF8F5]"
                : "border border-[#E0D9CD] bg-white text-[#66615A] hover:text-[#151414]"
            }`}
          >
            <ShoppingBag className="h-3.5 w-3.5 text-[#B88B3E]" />
            <span>Pedidos ({orders.length})</span>
          </button>
        </div>

        {/* ABA 1: EVENTOS */}
        {activeTab === "events" && (
          <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[440px_1fr]">
            {/* Formulário */}
            <form
              onSubmit={handleSaveEvent}
              className="h-fit space-y-4 rounded-2xl border border-[#EAE5DC] bg-white p-5 sm:p-6"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-serif text-xl font-semibold text-[#151414]">
                  {editingEventId ? "Editar evento" : "Novo evento"}
                </h2>
                {editingEventId && (
                  <button
                    type="button"
                    onClick={startCreateEvent}
                    className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-[#66615A] hover:text-[#151414]"
                  >
                    <X className="h-3.5 w-3.5" />
                    <span>Cancelar</span>
                  </button>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#151414]">
                  Nome do evento
                </label>
                <input
                  type="text"
                  placeholder="Ex.: Casamento Lucas & Beatriz"
                  value={eventForm.name}
                  onChange={(e) => {
                    const value = e.target.value;
                    setEventForm((prev) => ({
                      ...prev,
                      name: value,
                      slug: slugTouched ? prev.slug : slugify(value),
                    }));
                  }}
                  className={inputCls}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#151414]">
                  Slug (URL do evento)
                </label>
                <input
                  type="text"
                  placeholder="casamento-lucas-e-beatriz"
                  value={eventForm.slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setEventForm((prev) => ({
                      ...prev,
                      slug: slugify(e.target.value),
                    }));
                  }}
                  className={inputCls}
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#151414]">
                    Data
                  </label>
                  <input
                    type="date"
                    value={eventForm.date}
                    onChange={(e) =>
                      setEventForm((prev) => ({ ...prev, date: e.target.value }))
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#151414]">
                    Local
                  </label>
                  <input
                    type="text"
                    placeholder="Ex.: Breves, PA"
                    value={eventForm.location}
                    onChange={(e) =>
                      setEventForm((prev) => ({
                        ...prev,
                        location: e.target.value,
                      }))
                    }
                    className={inputCls}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#151414]">
                  Descrição curta
                </label>
                <textarea
                  rows={2}
                  placeholder="Informações sobre a cobertura fotográfica..."
                  value={eventForm.description}
                  onChange={(e) =>
                    setEventForm((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  className="w-full resize-y rounded-xl border border-[#DCD5C9] bg-white px-3 py-2 text-sm text-[#151414] placeholder:text-[#9A938A] outline-none focus:border-[#B88B3E] focus:ring-2 focus:ring-[#B88B3E]/20"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 border-t border-[#F0ECE4] pt-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#151414]">
                    Foto avulsa (R$)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    value={eventForm.unitPrice}
                    onChange={(e) =>
                      setEventForm((prev) => ({
                        ...prev,
                        unitPrice: e.target.value,
                      }))
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#151414]">
                    Pacote completo (R$)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={eventForm.fullPackagePrice}
                    onChange={(e) =>
                      setEventForm((prev) => ({
                        ...prev,
                        fullPackagePrice: e.target.value,
                      }))
                    }
                    className={inputCls}
                  />
                </div>
              </div>

              {/* Faixas de desconto */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-[#151414]">
                    Descontos progressivos
                  </label>
                  <button
                    type="button"
                    onClick={handleAddTier}
                    className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#B88B3E] hover:text-[#8C6829]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Adicionar faixa</span>
                  </button>
                </div>

                {eventForm.tiers.map((tier, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="number"
                      min="2"
                      placeholder="Qtd. mín."
                      value={tier.minQty}
                      onChange={(e) =>
                        setEventForm((prev) => ({
                          ...prev,
                          tiers: prev.tiers.map((t, i) =>
                            i === idx ? { ...t, minQty: e.target.value } : t
                          ),
                        }))
                      }
                      className={inputCls}
                    />
                    <input
                      type="number"
                      step="0.01"
                      min="0.5"
                      placeholder="R$/foto"
                      value={tier.unitPrice}
                      onChange={(e) =>
                        setEventForm((prev) => ({
                          ...prev,
                          tiers: prev.tiers.map((t, i) =>
                            i === idx ? { ...t, unitPrice: e.target.value } : t
                          ),
                        }))
                      }
                      className={inputCls}
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveTier(idx)}
                      aria-label="Remover faixa"
                      className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#EAE5DC] text-[#66615A] hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>

              {eventMessage && (
                <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
                  {eventMessage}
                </p>
              )}

              <button
                type="submit"
                className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#18181B] px-5 text-sm font-semibold text-[#FAF8F5] transition-colors hover:bg-[#27272A]"
              >
                <Plus className="h-4 w-4 text-[#B88B3E]" />
                <span>
                  {editingEventId ? "Salvar alterações" : "Criar evento"}
                </span>
              </button>
            </form>

            {/* Lista de eventos */}
            <div className="space-y-4">
              {events.map((event) => (
                <div
                  key={event.id}
                  className="flex flex-col gap-4 rounded-2xl border border-[#EAE5DC] bg-white p-4 sm:flex-row sm:items-center"
                >
                  <img
                    src={event.coverUrl}
                    alt={event.name}
                    className="h-28 w-full shrink-0 rounded-xl object-cover sm:h-24 sm:w-36"
                  />

                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-serif text-lg font-semibold text-[#151414]">
                      {event.name}
                    </h3>
                    <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#66615A]">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-[#B88B3E]" />
                        {formatDateBR(event.date)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-[#B88B3E]" />
                        {event.location}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Images className="h-3.5 w-3.5 text-[#B88B3E]" />
                        {event.photos.length} fotos
                      </span>
                    </div>

                    <div className="mt-2 flex flex-wrap gap-1.5 text-[11px]">
                      <span className="rounded-full bg-[#F5EFE4] px-2.5 py-0.5 font-semibold text-[#7D5B20]">
                        Avulsa {formatBRL(event.unitPrice)}
                      </span>
                      {sortTiers(event.tiers).map((t) => (
                        <span
                          key={t.minQty}
                          className="rounded-full border border-[#EAE5DC] px-2.5 py-0.5 text-[#66615A]"
                        >
                          {t.minQty}+: {formatBRL(t.unitPrice)}
                        </span>
                      ))}
                      {event.fullPackagePrice > 0 && (
                        <span className="rounded-full bg-[#18181B] px-2.5 py-0.5 font-medium text-[#FAF8F5]">
                          Pacote {formatBRL(event.fullPackagePrice)}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 sm:flex-col sm:items-end">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => startEditEvent(event)}
                        className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-[#E0D9CD] bg-white px-3 text-xs font-semibold text-[#151414] hover:border-[#B88B3E]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        <span>Editar</span>
                      </button>

                      <Link
                        href={`/evento/${event.slug}`}
                        target="_blank"
                        className="inline-flex h-8 items-center gap-1 rounded-full border border-[#E0D9CD] bg-[#FAF8F5] px-3 text-xs font-semibold text-[#151414] no-underline hover:border-[#18181B]"
                      >
                        <span>Abrir</span>
                        <ExternalLink className="h-3 w-3" />
                      </Link>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setTargetEventId(event.id);
                          setActiveTab("upload");
                        }}
                        className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full bg-[#F5EFE4] px-3 text-xs font-semibold text-[#7D5B20] hover:bg-[#EDE2CE]"
                      >
                        <Upload className="h-3 w-3" />
                        <span>Subir fotos</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (
                            window.confirm(
                              `Excluir o evento "${event.name}"?`
                            )
                          ) {
                            deleteEvent(event.id);
                          }
                        }}
                        aria-label={`Excluir ${event.name}`}
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#EAE5DC] text-[#66615A] hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ABA 2: UPLOAD DE FOTOS COM MARCA D'ÁGUA */}
        {activeTab === "upload" && (
          <div className="mt-6 space-y-6">
            <div className="rounded-2xl border border-[#EAE5DC] bg-white p-5 sm:p-6">
              <h2 className="font-serif text-xl font-semibold text-[#151414]">
                Upload com marca d&apos;água automática (HTML5 Canvas)
              </h2>
              <p className="mt-1 text-xs text-[#66615A]">
                Ao selecionar fotos do computador, o navegador redimensiona para
                no máximo <strong>1200px de largura</strong> e grava a marca
                d&apos;água diagonal diretamente nos pixels da prévia.
              </p>

              <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#151414]">
                    Evento de destino
                  </label>
                  <select
                    value={selectedUploadEvent?.id || ""}
                    onChange={(e) => setTargetEventId(e.target.value)}
                    className={inputCls}
                  >
                    {events.map((ev) => (
                      <option key={ev.id} value={ev.id}>
                        {ev.name} ({ev.photos.length} fotos)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#151414]">
                    Texto da marca d&apos;água
                  </label>
                  <input
                    type="text"
                    value={watermarkLabel}
                    onChange={(e) => setWatermarkLabel(e.target.value)}
                    placeholder="CREATIVE"
                    className={inputCls}
                  />
                </div>

                <div className="flex items-end">
                  <label className="flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#18181B] px-5 text-xs font-semibold text-[#FAF8F5] transition-colors hover:bg-[#27272A]">
                    <Upload className="h-3.5 w-3.5 text-[#B88B3E]" />
                    <span>
                      {processingUpload
                        ? "Gerando marca d'água..."
                        : "Selecionar imagens"}
                    </span>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleSelectFiles}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {uploadMessage && (
                <p className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
                  {uploadMessage}
                </p>
              )}
            </div>

            {/* Comparativo antes / depois */}
            {pendingPreviews.length > 0 && (
              <div className="space-y-4 rounded-2xl border border-[#B88B3E]/40 bg-white p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-serif text-lg font-semibold text-[#151414]">
                      Comparativo antes de adicionar ({pendingPreviews.length})
                    </h3>
                    <p className="text-xs text-[#66615A]">
                      Confira a imagem original à esquerda e a prévia protegida
                      com marca d&apos;água à direita.
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPendingPreviews([])}
                      className="inline-flex h-10 cursor-pointer items-center rounded-full border border-[#DCD5C9] px-4 text-xs font-semibold text-[#66615A] hover:text-[#151414]"
                    >
                      Descartar
                    </button>
                    <button
                      type="button"
                      onClick={handleConfirmAddPhotos}
                      className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-[#B88B3E] px-5 text-xs font-semibold text-white transition-colors hover:bg-[#A17730]"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>
                        Adicionar ao evento ({pendingPreviews.length})
                      </span>
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  {pendingPreviews.map((item, idx) => (
                    <div
                      key={`${item.fileName}-${idx}`}
                      className="rounded-xl border border-[#EAE5DC] bg-[#FAF8F5] p-4"
                    >
                      <div className="mb-3 flex items-center justify-between gap-2">
                        <p className="truncate text-xs font-semibold text-[#151414]">
                          {item.fileName}{" "}
                          <span className="font-normal text-[#66615A]">
                            ({item.width} × {item.height}px)
                          </span>
                        </p>
                        <button
                          type="button"
                          onClick={() =>
                            setPendingPreviews((prev) =>
                              prev.filter((_, i) => i !== idx)
                            )
                          }
                          className="inline-flex cursor-pointer items-center gap-1 text-xs text-red-600 hover:underline"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Remover</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <p className="mb-1.5 text-[11px] font-semibold tracking-wider text-[#66615A] uppercase">
                            Original (entrega após Pix)
                          </p>
                          <img
                            src={item.originalUrl}
                            alt={`Original ${item.fileName}`}
                            className="aspect-[4/3] w-full rounded-lg border border-[#EAE5DC] object-cover"
                          />
                        </div>

                        <div>
                          <p className="mb-1.5 text-[11px] font-semibold tracking-wider text-[#9E732B] uppercase">
                            Prévia protegida (marca gravada nos pixels)
                          </p>
                          <img
                            src={item.previewUrl}
                            alt={`Prévia protegida ${item.fileName}`}
                            className="aspect-[4/3] w-full rounded-lg border border-[#B88B3E]/40 object-cover"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Fotos já publicadas no evento */}
            {selectedUploadEvent && (
              <div className="rounded-2xl border border-[#EAE5DC] bg-white p-5 sm:p-6">
                <h3 className="font-serif text-lg font-semibold text-[#151414]">
                  Fotos em &ldquo;{selectedUploadEvent.name}&rdquo; (
                  {selectedUploadEvent.photos.length})
                </h3>

                {selectedUploadEvent.photos.length === 0 ? (
                  <p className="mt-3 text-xs text-[#66615A]">
                    Nenhuma foto publicada ainda neste evento.
                  </p>
                ) : (
                  <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-6">
                    {selectedUploadEvent.photos.map((photo) => (
                      <div
                        key={photo.id}
                        className="group relative overflow-hidden rounded-xl border border-[#EAE5DC] bg-[#18181B]"
                      >
                        <img
                          src={photo.previewUrl}
                          alt={photo.title}
                          className="aspect-[4/3] w-full object-cover"
                        />
                        <div className="flex items-center justify-between bg-white px-2 py-1.5">
                          <span className="truncate text-[10px] font-semibold text-[#151414]">
                            #{photo.number}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              removePhotoFromEvent(
                                selectedUploadEvent.id,
                                photo.id
                              )
                            }
                            aria-label={`Remover foto ${photo.number}`}
                            className="cursor-pointer text-[#66615A] hover:text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ABA 3: PEDIDOS */}
        {activeTab === "orders" && (
          <div className="mt-6 space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-[#EAE5DC] bg-white p-5">
                <p className="text-xs font-medium text-[#66615A]">
                  Total em pedidos pagos
                </p>
                <p className="mt-1 font-serif text-2xl font-semibold text-[#151414]">
                  {formatBRL(orderStats.revenue)}
                </p>
              </div>
              <div className="rounded-2xl border border-[#EAE5DC] bg-white p-5">
                <p className="text-xs font-medium text-[#66615A]">
                  Pedidos pagos
                </p>
                <p className="mt-1 font-serif text-2xl font-semibold text-emerald-700">
                  {orderStats.paid}
                </p>
              </div>
              <div className="rounded-2xl border border-[#EAE5DC] bg-white p-5">
                <p className="text-xs font-medium text-[#66615A]">
                  Aguardando Pix
                </p>
                <p className="mt-1 font-serif text-2xl font-semibold text-[#9E732B]">
                  {orderStats.pending}
                </p>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#EAE5DC] bg-white">
              {orders.length === 0 ? (
                <p className="p-8 text-center text-sm text-[#66615A]">
                  Nenhum pedido registrado ainda.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[720px] border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#EAE5DC] bg-[#FAF8F5] text-[11px] font-semibold tracking-wider text-[#66615A] uppercase">
                        <th className="px-4 py-3">Pedido</th>
                        <th className="px-4 py-3">Cliente</th>
                        <th className="px-4 py-3">WhatsApp</th>
                        <th className="px-4 py-3">Evento</th>
                        <th className="px-4 py-3">Fotos</th>
                        <th className="px-4 py-3">Total</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Ação</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F0ECE4]">
                      {orders.map((order) => (
                        <tr key={order.id} className="hover:bg-[#FAF8F5]/60">
                          <td className="px-4 py-3.5 font-mono text-xs font-semibold text-[#151414]">
                            {order.id}
                          </td>
                          <td className="px-4 py-3.5">
                            <p className="font-semibold text-[#151414]">
                              {order.customerName}
                            </p>
                            <p className="text-xs text-[#66615A]">
                              {order.customerEmail}
                            </p>
                          </td>
                          <td className="px-4 py-3.5 text-xs text-[#151414]">
                            {order.customerWhatsapp}
                          </td>
                          <td className="px-4 py-3.5 text-xs text-[#66615A]">
                            {order.eventName}
                          </td>
                          <td className="px-4 py-3.5 text-xs font-medium text-[#151414]">
                            {order.photoCount}
                            {order.isFullPackage && (
                              <span className="ml-1 rounded-full bg-[#F5EFE4] px-1.5 py-0.5 text-[10px] font-semibold text-[#7D5B20]">
                                Pacote
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3.5 font-semibold text-[#151414]">
                            {formatBRL(order.total)}
                          </td>
                          <td className="px-4 py-3.5">
                            {order.status === "paid" ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                                <CheckCircle2 className="h-3 w-3" />
                                Pago
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#F5EFE4] px-2.5 py-1 text-[11px] font-semibold text-[#8C6829] ring-1 ring-[#E2CFA8]">
                                <Clock className="h-3 w-3" />
                                Pendente
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3.5 text-right">
                            {order.status === "pending" ? (
                              <button
                                type="button"
                                onClick={() => markOrderPaid(order.id)}
                                className="inline-flex h-8 cursor-pointer items-center rounded-full bg-[#18181B] px-3 text-[11px] font-semibold text-[#FAF8F5] hover:bg-[#B88B3E]"
                              >
                                Aprovar Pix
                              </button>
                            ) : (
                              <span className="text-xs text-[#9A938A]">
                                Liberado
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
