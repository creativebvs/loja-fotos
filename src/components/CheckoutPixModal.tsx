"use client";

import { useEffect, useState } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  Lock,
  QrCode,
  Sparkles,
  X,
} from "lucide-react";
import type { EventPhoto, Order, PhotoEvent, PricingSummary } from "@/lib/types";
import { formatBRL } from "@/lib/pricing";
import { triggerPhotoDownload } from "@/lib/watermark";
import { useStore } from "./StoreProvider";

type CheckoutPixModalProps = {
  open: boolean;
  onClose: () => void;
  event: PhotoEvent;
  selectedPhotos: EventPhoto[];
  pricing: PricingSummary;
  onOrderCompleted?: () => void;
};

type Step = "form" | "pix" | "approved";

/** Gera um padrão visual de QR Code determinístico em SVG para o modo simulado. */
function SimulatedQrSvg({ seed }: { seed: string }) {
  const size = 21;
  const cells: boolean[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => false)
  );

  const drawFinder = (startR: number, startC: number) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
        const isCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        cells[startR + r][startC + c] = isBorder || isCenter;
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 1000003;
  }

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const inTopLeft = r < 8 && c < 8;
      const inTopRight = r < 8 && c >= size - 8;
      const inBottomLeft = r >= size - 8 && c < 8;
      if (inTopLeft || inTopRight || inBottomLeft) continue;
      hash = (hash * 1103515245 + 12345) & 0x7fffffff;
      cells[r][c] = hash % 100 < 48;
    }
  }

  return (
    <svg
      viewBox={`0 0 ${size + 2} ${size + 2}`}
      className="h-44 w-44 rounded-lg bg-white p-2 shadow-inner ring-1 ring-[#EAE5DC]"
      role="img"
      aria-label="QR Code Pix simulado"
    >
      <rect width={size + 2} height={size + 2} fill="#FFFFFF" />
      {cells.map((row, r) =>
        row.map((active, c) =>
          active ? (
            <rect
              key={`${r}-${c}`}
              x={c + 1}
              y={r + 1}
              width={1}
              height={1}
              fill="#151414"
            />
          ) : null
        )
      )}
    </svg>
  );
}

export function CheckoutPixModal({
  open,
  onClose,
  event,
  selectedPhotos,
  pricing,
  onOrderCompleted,
}: CheckoutPixModalProps) {
  const { createOrder, markOrderPaid } = useStore();

  const [step, setStep] = useState<Step>("form");
  const [name, setName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open) {
      // Reinicia o estado somente quando o modal fecha completamente
      const timer = setTimeout(() => {
        setStep("form");
        setError(null);
        setCopied(false);
        setCreatedOrder(null);
      }, 180);
      return () => clearTimeout(timer);
    }
  }, [open]);

  if (!open) return null;

  function handleGeneratePix(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError("Informe seu nome completo.");
      return;
    }
    if (!whatsapp.trim()) {
      setError("Informe seu número de WhatsApp.");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      setError("Informe um e-mail válido.");
      return;
    }

    setError(null);
    const order = createOrder({
      eventId: event.id,
      customerName: name,
      customerWhatsapp: whatsapp,
      customerEmail: email,
      photoIds: selectedPhotos.map((p) => p.id),
      isFullPackage: pricing.isFullPackageBest,
      unitPriceApplied: pricing.appliedUnitPrice,
      subtotal: pricing.subtotal,
      discountAmount: pricing.savings,
      total: pricing.finalTotal,
    });
    setCreatedOrder(order);
    setStep("pix");
  }

  async function handleCopyPix() {
    if (!createdOrder) return;
    try {
      await navigator.clipboard.writeText(createdOrder.pixCode);
    } catch {
      // Fallback caso clipboard API esteja indisponível
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  function handleSimulatePaid() {
    if (!createdOrder) return;
    markOrderPaid(createdOrder.id);
    setCreatedOrder({
      ...createdOrder,
      status: "paid",
      paidAt: new Date().toISOString(),
    });
    setStep("approved");
    onOrderCompleted?.();
  }

  function getDownloadExtension(dataUrl: string) {
    if (dataUrl.startsWith("data:image/svg")) return "svg";
    if (dataUrl.startsWith("data:image/png")) return "png";
    if (dataUrl.startsWith("data:image/webp")) return "webp";
    return "jpg";
  }

  function handleDownloadPhoto(photo: EventPhoto) {
    const ext = getDownloadExtension(photo.downloadUrl);
    triggerPhotoDownload(
      photo.downloadUrl,
      `${event.slug}-foto-${photo.number}.${ext}`
    );
  }

  function handleDownloadAll() {
    selectedPhotos.forEach((photo, idx) => {
      setTimeout(() => handleDownloadPhoto(photo), idx * 180);
    });
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Checkout Pix"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#151414]/75 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#EAE5DC] bg-[#FAF8F5] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabeçalho do modal */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-[#EAE5DC] bg-[#FAF8F5]/95 px-6 py-4 backdrop-blur">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.18em] text-[#B88B3E] uppercase">
              {step === "form" && "Finalizar Pedido"}
              {step === "pix" && "Pagamento via Pix"}
              {step === "approved" && "Pedido Aprovado"}
            </p>
            <h2 className="mt-0.5 font-serif text-2xl font-semibold text-[#151414]">
              {step === "form" && "Seus dados para envio"}
              {step === "pix" && `Pague ${formatBRL(pricing.finalTotal)}`}
              {step === "approved" && "Suas fotos estão liberadas!"}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar checkout"
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#E0D9CD] bg-white text-[#151414] transition-colors hover:bg-[#18181B] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6">
          {/* Resumo compacto */}
          {step !== "approved" && (
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#EAE5DC] bg-white px-4 py-3">
              <div>
                <p className="text-xs font-medium text-[#66615A]">
                  {event.name}
                </p>
                <p className="mt-0.5 text-sm font-semibold text-[#151414]">
                  {pricing.isFullPackageBest
                    ? `Pacote Completo (${selectedPhotos.length} fotos)`
                    : `${selectedPhotos.length} ${
                        selectedPhotos.length === 1
                          ? "foto selecionada"
                          : "fotos selecionadas"
                      }`}
                </p>
              </div>
              <div className="text-right">
                {pricing.savings > 0 && (
                  <p className="text-[11px] font-medium text-[#66615A] line-through">
                    {formatBRL(pricing.subtotal)}
                  </p>
                )}
                <p className="text-lg font-bold text-[#151414]">
                  {formatBRL(pricing.finalTotal)}
                </p>
              </div>
            </div>
          )}

          {/* ETAPA 1: Formulário */}
          {step === "form" && (
            <form onSubmit={handleGeneratePix} className="space-y-4">
              <div>
                <label
                  htmlFor="checkout-name"
                  className="mb-1.5 block text-xs font-semibold text-[#151414]"
                >
                  Nome completo
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  placeholder="Ex.: Ana Paula Ferreira"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[#DCD5C9] bg-white px-3.5 text-sm text-[#151414] placeholder:text-[#9A938A] outline-none transition-colors focus:border-[#B88B3E] focus:ring-2 focus:ring-[#B88B3E]/20"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-whatsapp"
                  className="mb-1.5 block text-xs font-semibold text-[#151414]"
                >
                  WhatsApp
                </label>
                <input
                  id="checkout-whatsapp"
                  type="tel"
                  placeholder="(91) 99999-9999"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[#DCD5C9] bg-white px-3.5 text-sm text-[#151414] placeholder:text-[#9A938A] outline-none transition-colors focus:border-[#B88B3E] focus:ring-2 focus:ring-[#B88B3E]/20"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-email"
                  className="mb-1.5 block text-xs font-semibold text-[#151414]"
                >
                  E-mail
                </label>
                <input
                  id="checkout-email"
                  type="email"
                  placeholder="seuemail@exemplo.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[#DCD5C9] bg-white px-3.5 text-sm text-[#151414] placeholder:text-[#9A938A] outline-none transition-colors focus:border-[#B88B3E] focus:ring-2 focus:ring-[#B88B3E]/20"
                />
              </div>

              {error && (
                <p className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#18181B] px-6 text-sm font-semibold text-[#FAF8F5] transition-colors hover:bg-[#27272A]"
              >
                <QrCode className="h-4 w-4 text-[#B88B3E]" />
                <span>Gerar Pix</span>
              </button>

              <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#66615A]">
                <Lock className="h-3.5 w-3.5 text-[#B88B3E]" />
                <span>
                  Ambiente de teste (Etapa 1): nenhum valor real será cobrado.
                </span>
              </p>
            </form>
          )}

          {/* ETAPA 2: QR Code Pix Simulado */}
          {step === "pix" && createdOrder && (
            <div className="flex flex-col items-center gap-5 text-center">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#F5EFE4] px-3 py-1 text-xs font-semibold text-[#8C6829]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Pedido {createdOrder.id} · Aguardando pagamento</span>
              </div>

              <SimulatedQrSvg seed={createdOrder.pixCode} />

              <div className="w-full space-y-2.5">
                <div className="rounded-xl border border-[#EAE5DC] bg-white p-3 text-left">
                  <p className="mb-1 text-[10px] font-semibold tracking-wider text-[#66615A] uppercase">
                    Pix Copia e Cola (simulado)
                  </p>
                  <p className="break-all font-mono text-[11px] text-[#151414]">
                    {createdOrder.pixCode}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleCopyPix}
                  className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#18181B] bg-white text-sm font-semibold text-[#151414] transition-colors hover:bg-[#18181B] hover:text-white"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-600" />
                      <span>Código Pix copiado!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      <span>Copiar código Pix</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleSimulatePaid}
                  className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#B88B3E] text-sm font-semibold text-white transition-colors hover:bg-[#A17730]"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Simular pagamento aprovado (Modo Teste)</span>
                </button>
              </div>

              <p className="text-xs text-[#66615A]">
                Assim que confirmado, o download das suas{" "}
                {selectedPhotos.length} fotos é liberado na hora nesta mesma
                tela.
              </p>
            </div>
          )}

          {/* ETAPA 3: Pedido Aprovado + Downloads */}
          {step === "approved" && createdOrder && (
            <div className="space-y-5">
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
                <h3 className="mt-2 font-serif text-xl font-semibold text-emerald-950">
                  Pagamento confirmado!
                </h3>
                <p className="mt-1 text-xs text-emerald-800">
                  Pedido <strong>{createdOrder.id}</strong> registrado para{" "}
                  <strong>{createdOrder.customerName}</strong> (
                  {formatBRL(createdOrder.total)}).
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-semibold text-[#151414]">
                  Suas fotos ({selectedPhotos.length})
                </h4>
                {selectedPhotos.length > 1 && (
                  <button
                    type="button"
                    onClick={handleDownloadAll}
                    className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-[#18181B] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#27272A]"
                  >
                    <Download className="h-3.5 w-3.5 text-[#B88B3E]" />
                    <span>Baixar todas</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {selectedPhotos.map((photo) => (
                  <div
                    key={photo.id}
                    className="flex items-center gap-3 rounded-xl border border-[#EAE5DC] bg-white p-2.5"
                  >
                    <img
                      src={photo.downloadUrl}
                      alt={photo.title}
                      className="h-14 w-14 shrink-0 rounded-lg object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-[#151414]">
                        #{photo.number} · {photo.title}
                      </p>
                      <button
                        type="button"
                        onClick={() => handleDownloadPhoto(photo)}
                        className="mt-1 inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#B88B3E] hover:text-[#8C6829]"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Baixar foto</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={onClose}
                className="flex h-11 w-full cursor-pointer items-center justify-center rounded-full border border-[#D8D1C4] bg-white text-sm font-semibold text-[#151414] transition-colors hover:bg-[#18181B] hover:text-white"
              >
                Voltar para a galeria
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
