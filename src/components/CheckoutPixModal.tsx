"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, ExternalLink, Info, Loader2, Lock, X } from "lucide-react";
import type { PricingCalculation, PublicEventDetail, PublicPhoto } from "@/lib/types";
import { formatBRL } from "@/lib/pricing";

type CheckoutPixModalProps = {
  open: boolean;
  onClose: () => void;
  event: PublicEventDetail;
  selectedPhotos: PublicPhoto[];
  pricing: PricingCalculation;
};

type CreatedState = {
  access_token: string;
  checkout_url: string | null;
  order_url: string;
  warning: string | null;
};

export function CheckoutPixModal({
  open,
  onClose,
  event,
  selectedPhotos,
  pricing,
}: CheckoutPixModalProps) {
  const [name, setName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [redirecting, setRedirecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<CreatedState | null>(null);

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
      const t = setTimeout(() => {
        setCreated(null);
        setError(null);
        setRedirecting(false);
      }, 150);
      return () => clearTimeout(t);
    }
  }, [open]);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 3) {
      setError("Por favor, informe seu nome completo.");
      return;
    }
    if (whatsapp.replace(/\D/g, "").length < 10) {
      setError("Por favor, informe um número de WhatsApp válido com DDD.");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      setError("Por favor, informe um e-mail válido.");
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId: event.id,
          customerName: name.trim(),
          customerWhatsapp: whatsapp.trim(),
          customerEmail: email.trim(),
          photoIds: selectedPhotos.map((p) => p.id),
          isFullPackage: pricing.isFullPackageBest,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.message || "Não foi possível iniciar o pagamento.");
      }

      const nextState: CreatedState = {
        access_token: data.access_token || "",
        checkout_url: data.checkout_url || null,
        order_url: data.order_url || `/pedido/${data.access_token}`,
        warning: data.warning || null,
      };
      setCreated(nextState);

      if (nextState.checkout_url) {
        setRedirecting(true);
        window.location.assign(nextState.checkout_url);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Erro ao finalizar pedido."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Revisar e pagar"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-xl overflow-y-auto border border-[#E2E8F0] bg-[#FFFFFF]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabeçalho */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-[#214750] bg-[#0f2429] px-5 py-4 text-[#f4f7f6] sm:px-6">
          <div>
            <h2 className="font-display text-xl font-bold">Revisar e pagar</h2>
            <p className="text-sm text-[#8ba2a7]">{event.title}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar checkout"
            className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center border border-[#214750] bg-[#142e34] text-[#f4f7f6] hover:border-[#ffb730]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6">
          {/* Resumo financeiro */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border border-[#E2E8F0] bg-[#F8FAFC] p-4">
            <div>
              <p className="text-sm text-[#475569]">
                {pricing.isFullPackageBest
                  ? `Pacote Completo (${selectedPhotos.length} fotos)`
                  : `${selectedPhotos.length} ${
                      selectedPhotos.length === 1
                        ? "foto selecionada"
                        : "fotos selecionadas"
                    }`}
              </p>
              {pricing.savings > 0 && (
                <p className="tabular-nums text-sm font-semibold text-emerald-700">
                  Economia de {formatBRL(pricing.savings)}
                </p>
              )}
            </div>
            <div className="text-right">
              {pricing.savings > 0 && (
                <p className="tabular-nums text-sm text-[#475569] line-through">
                  {formatBRL(pricing.subtotal)}
                </p>
              )}
              <p className="font-display tabular-nums text-2xl font-extrabold text-[#0F172A]">
                {formatBRL(pricing.finalTotal)}
              </p>
            </div>
          </div>

          {!created ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <p className="text-sm text-[#475569]">
                Informe seus dados para gerar seu link exclusivo de download.
                Não é necessário criar senha.
              </p>

              <div>
                <label
                  htmlFor="guest-name"
                  className="mb-1.5 block text-sm font-semibold text-[#0F172A]"
                >
                  Nome completo
                </label>
                <input
                  id="guest-name"
                  type="text"
                  autoComplete="name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex.: Mariana Souza Oliveira"
                  className="h-12 w-full border border-[#CBD5E1] bg-white px-3.5 text-base text-[#0F172A] placeholder:text-[#64748B] focus:border-[#0f2429]"
                />
              </div>

              <div>
                <label
                  htmlFor="guest-whatsapp"
                  className="mb-1.5 block text-sm font-semibold text-[#0F172A]"
                >
                  WhatsApp
                </label>
                <input
                  id="guest-whatsapp"
                  type="tel"
                  autoComplete="tel"
                  required
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="(91) 99999-9999"
                  className="h-12 w-full border border-[#CBD5E1] bg-white px-3.5 text-base text-[#0F172A] placeholder:text-[#64748B] focus:border-[#0f2429]"
                />
              </div>

              <div>
                <label
                  htmlFor="guest-email"
                  className="mb-1.5 block text-sm font-semibold text-[#0F172A]"
                >
                  E-mail
                </label>
                <input
                  id="guest-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seuemail@exemplo.com"
                  className="h-12 w-full border border-[#CBD5E1] bg-white px-3.5 text-base text-[#0F172A] placeholder:text-[#64748B] focus:border-[#0f2429]"
                />
              </div>

              {error && (
                <p
                  role="alert"
                  className="border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 bg-[#ffb730] px-6 text-base font-bold text-[#0a1a1e] transition-colors hover:bg-[#e5a122] disabled:opacity-70"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span>Abrindo pagamento seguro InfinitePay...</span>
                  </>
                ) : (
                  <>
                    <Lock className="h-4 w-4" />
                    <span>Finalizar e pagar</span>
                  </>
                )}
              </button>

              <p className="text-center text-sm leading-relaxed text-[#475569]">
                Pix com aprovação na hora (taxa zero) ou cartão de crédito em
                até 12x. Após pagar, você volta automaticamente para baixar suas
                fotos sem marca d&apos;água.
              </p>
            </form>
          ) : (
            <div className="space-y-4">
              {created.checkout_url ? (
                <>
                  <div className="flex items-center gap-3 border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-sm text-[#0F172A]">
                    <Loader2
                      className={`h-5 w-5 shrink-0 text-[#0f2429] ${
                        redirecting ? "animate-spin" : ""
                      }`}
                    />
                    <p>
                      <strong>Abrindo pagamento seguro InfinitePay...</strong>{" "}
                      Se não redirecionar automaticamente, clique no botão
                      abaixo.
                    </p>
                  </div>

                  <a
                    href={created.checkout_url}
                    className="flex h-12 w-full items-center justify-center gap-2 bg-[#ffb730] px-6 text-base font-bold text-[#0a1a1e] no-underline hover:bg-[#e5a122]"
                  >
                    <span>Ir para pagamento (Pix ou Cartão)</span>
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </>
              ) : (
                <div className="flex items-start gap-2.5 border border-amber-400 bg-amber-50 p-4 text-sm text-amber-950">
                  <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
                  <p>
                    {created.warning ||
                      "Pedido criado em modo pendente. Configure INFINITEPAY_HANDLE na Vercel para ativar o checkout automático."}
                  </p>
                </div>
              )}

              <Link
                href={created.order_url}
                className="flex h-12 w-full items-center justify-center gap-2 border border-[#0f2429] bg-[#0f2429] px-5 text-base font-semibold text-[#f4f7f6] no-underline hover:bg-[#142e34]"
              >
                <span>Acompanhar meu pedido</span>
                <ArrowRight className="h-4 w-4 text-[#ffb730]" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
