"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  Download,
  ExternalLink,
  MessageCircle,
  RefreshCw,
} from "lucide-react";
import { formatBRL, formatDateBR } from "@/lib/pricing";
import { STORE_CONTACT } from "@/lib/types";

type OrderPayload = {
  id: string;
  access_token: string;
  status: "pending" | "paid" | "expired" | "cancelled";
  customer_name: string;
  is_full_package: boolean;
  photo_count: number;
  unit_price: number;
  total_amount: number;
  payment_provider: string;
  checkout_url: string | null;
  infinitepay_slug: string | null;
  transaction_nsu: string | null;
  capture_method: string | null;
  receipt_url: string | null;
  paid_at: string | null;
  created_at: string;
  event: {
    id: string;
    slug: string;
    title: string;
    event_date: string;
    location: string;
  } | null;
  photos: {
    id: string;
    filename: string;
    preview_url: string;
    width: number | null;
    height: number | null;
  }[];
};

export function OrderTrackingClient({ token }: { token: string }) {
  const searchParams = useSearchParams();
  const autoVerifiedRef = useRef(false);

  const [order, setOrder] = useState<OrderPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const [verifyFeedback, setVerifyFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isInAppBrowser, setIsInAppBrowser] = useState(false);
  const [downloadingAll, setDownloadingAll] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState({ done: 0, total: 0 });

  useEffect(() => {
    const ua = navigator.userAgent || "";
    if (/FBAN|FBAV|Instagram|WhatsApp/i.test(ua)) {
      setIsInAppBrowser(true);
    }
  }, []);

  const fetchOrder = useCallback(async (): Promise<OrderPayload | null> => {
    setError(null);
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(token)}`, {
        cache: "no-store",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || "Pedido não encontrado.");
      }
      setOrder(data);
      return data as OrderPayload;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao carregar pedido.");
      return null;
    } finally {
      setLoading(false);
    }
  }, [token]);

  const verifyWithInfinitePay = useCallback(
    async (
      overrides?: {
        slug?: string | null;
        transaction_nsu?: string | null;
        capture_method?: string | null;
        receipt_url?: string | null;
      },
      silent = false
    ) => {
      setVerifying(true);
      if (!silent) setVerifyFeedback(null);

      try {
        const res = await fetch(
          `/api/orders/${encodeURIComponent(token)}/verify`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              slug: overrides?.slug || searchParams.get("slug") || undefined,
              transaction_nsu:
                overrides?.transaction_nsu ||
                searchParams.get("transaction_nsu") ||
                undefined,
              capture_method:
                overrides?.capture_method ||
                searchParams.get("capture_method") ||
                undefined,
              receipt_url:
                overrides?.receipt_url ||
                searchParams.get("receipt_url") ||
                undefined,
            }),
          }
        );

        const data = await res.json();
        if (data?.paid === true) {
          setVerifyFeedback("Pagamento confirmado! Seus downloads foram liberados.");
          await fetchOrder();
        } else if (!silent) {
          setVerifyFeedback(
            data?.message || "Pagamento ainda não confirmado pela InfinitePay."
          );
          await fetchOrder();
        }
      } catch {
        if (!silent) {
          setVerifyFeedback("Não foi possível verificar agora. Tente novamente.");
        }
      } finally {
        setVerifying(false);
      }
    },
    [token, searchParams, fetchOrder]
  );

  useEffect(() => {
    (async () => {
      const loaded = await fetchOrder();
      if (!loaded || loaded.status === "paid" || autoVerifiedRef.current) {
        return;
      }

      const qpSlug = searchParams.get("slug") || searchParams.get("invoice_slug");
      const qpTx = searchParams.get("transaction_nsu");
      const hasReturnParams = Boolean(qpSlug && qpTx);
      const hasSavedParams = Boolean(
        loaded.infinitepay_slug && loaded.transaction_nsu
      );

      if (hasReturnParams || hasSavedParams) {
        autoVerifiedRef.current = true;
        await verifyWithInfinitePay(
          {
            slug: qpSlug || loaded.infinitepay_slug,
            transaction_nsu: qpTx || loaded.transaction_nsu,
            capture_method: searchParams.get("capture_method"),
            receipt_url: searchParams.get("receipt_url"),
          },
          true
        );
      }
    })();
  }, [fetchOrder, searchParams, verifyWithInfinitePay]);

  async function handleDownloadAll() {
    if (!order || order.photos.length === 0) return;
    setDownloadingAll(true);
    setDownloadProgress({ done: 0, total: order.photos.length });

    for (let i = 0; i < order.photos.length; i++) {
      const photo = order.photos[i];
      try {
        const res = await fetch(
          `/api/orders/${encodeURIComponent(token)}/download?photoId=${encodeURIComponent(
            photo.id
          )}&format=json`
        );
        const data = await res.json();
        if (res.ok && data?.url) {
          const link = document.createElement("a");
          link.href = data.url;
          link.download = photo.filename;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        }
      } catch {
        // segue para próxima foto
      }
      setDownloadProgress({ done: i + 1, total: order.photos.length });
      await new Promise((r) => setTimeout(r, 650));
    }

    setDownloadingAll(false);
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center text-base text-[#475569]">
        Carregando seu pedido...
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-[#0F172A]">
          Pedido não encontrado
        </h1>
        <p className="mt-2 text-base text-[#475569]">
          {error || "Verifique o link recebido ou fale conosco no WhatsApp."}
        </p>
        <a
          href={STORE_CONTACT.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-flex h-12 items-center gap-2 bg-[#ffb730] px-6 text-base font-bold text-[#0a1a1e] no-underline"
        >
          <MessageCircle className="h-5 w-5" />
          <span>Falar no WhatsApp</span>
        </a>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Banner para navegador interno */}
      {isInAppBrowser && (
        <div className="mb-6 flex items-start gap-3 border border-[#0f2429] bg-[#F8FAFC] p-4 text-sm text-[#0F172A]">
          <ExternalLink className="mt-0.5 h-5 w-5 shrink-0 text-[#0f2429]" />
          <p>
            Você abriu este link dentro de um aplicativo (WhatsApp/Instagram).
            Se o download não iniciar, toque nos <strong>3 pontinhos</strong>{" "}
            no canto da tela e escolha <strong>&ldquo;Abrir no navegador&rdquo;</strong>.
          </p>
        </div>
      )}

      {/* Resumo do pedido */}
      <div className="border border-[#E2E8F0] bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-[#475569]">
              Pedido de {order.customer_name}
            </p>
            <h1 className="font-display mt-1 text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
              {order.event?.title || "Fotos do Evento"}
            </h1>
            {order.event && (
              <p className="mt-1 text-sm text-[#475569]">
                {formatDateBR(order.event.event_date)} · {order.event.location}
              </p>
            )}
          </div>

          <div className="text-right">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 text-sm font-bold ${
                order.status === "paid"
                  ? "bg-emerald-100 text-emerald-900"
                  : "bg-amber-100 text-amber-900"
              }`}
            >
              {order.status === "paid" && <CheckCircle2 className="h-4 w-4" />}
              <span>
                {order.status === "paid"
                  ? "Pagamento aprovado"
                  : "Aguardando pagamento"}
              </span>
            </span>
            <p className="font-display tabular-nums mt-2 text-2xl font-extrabold text-[#0F172A]">
              {formatBRL(order.total_amount)}
            </p>
            <p className="tabular-nums text-sm text-[#475569]">
              {order.photo_count}{" "}
              {order.photo_count === 1 ? "foto" : "fotos"}
              {order.is_full_package ? " (Pacote Completo)" : ""}
            </p>
            {order.status === "paid" && order.receipt_url && (
              <a
                href={order.receipt_url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-[#475569] underline hover:text-[#0F172A]"
              >
                <span>Ver comprovante InfinitePay</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Estado PENDENTE */}
      {order.status === "pending" && (
        <div className="mt-6 space-y-4 border border-[#E2E8F0] bg-[#F8FAFC] p-6">
          <h2 className="font-display text-xl font-bold text-[#0F172A]">
            Conclua seu pagamento
          </h2>
          <p className="text-sm text-[#475569]">
            Pix com aprovação na hora (taxa zero) ou cartão de crédito em até
            12x. Assim que o pagamento for confirmado pela InfinitePay, seus
            downloads em alta resolução serão liberados nesta página.
          </p>

          <div className="flex flex-wrap gap-3">
            {order.checkout_url && (
              <a
                href={order.checkout_url}
                className="inline-flex h-12 items-center justify-center gap-2 bg-[#ffb730] px-6 text-base font-bold text-[#0a1a1e] no-underline hover:bg-[#e5a122]"
              >
                <span>Ir para pagamento (Pix ou Cartão)</span>
                <ExternalLink className="h-4 w-4" />
              </a>
            )}

            <button
              type="button"
              disabled={verifying}
              onClick={() => verifyWithInfinitePay(undefined, false)}
              className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 border border-[#0f2429] bg-[#0f2429] px-5 text-base font-semibold text-[#f4f7f6] hover:bg-[#142e34] disabled:opacity-60"
            >
              <RefreshCw
                className={`h-4 w-4 ${verifying ? "animate-spin" : ""}`}
              />
              <span>
                {verifying ? "Verificando..." : "Já paguei — verificar agora"}
              </span>
            </button>
          </div>

          {verifyFeedback && (
            <p className="text-sm font-medium text-[#0F172A]">{verifyFeedback}</p>
          )}
        </div>
      )}

      {/* Estado PAGO */}
      {order.status === "paid" && (
        <div className="mt-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 border border-[#E2E8F0] bg-[#F8FAFC] p-5">
            <div>
              <h2 className="font-display text-xl font-bold text-[#0F172A]">
                Suas fotos em alta resolução
              </h2>
              <p className="text-sm text-[#475569]">
                Arquivos originais JPG sem marca d&apos;água (link seguro válido
                por 15 minutos a cada clique).
              </p>
            </div>

            {order.photos.length > 1 && (
              <button
                type="button"
                disabled={downloadingAll}
                onClick={handleDownloadAll}
                className="inline-flex h-12 cursor-pointer items-center gap-2 bg-[#ffb730] px-6 text-base font-bold text-[#0a1a1e] hover:bg-[#e5a122] disabled:opacity-60"
              >
                <Download className="h-5 w-5" />
                <span>
                  {downloadingAll
                    ? `Baixando (${downloadProgress.done}/${downloadProgress.total})...`
                    : "Baixar todas"}
                </span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {order.photos.map((photo) => (
              <div
                key={photo.id}
                className="flex flex-col border border-[#E2E8F0] bg-white"
              >
                <div className="aspect-[4/5] w-full overflow-hidden bg-[#0f2429]">
                  <img
                    src={photo.preview_url}
                    alt={photo.filename}
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <div className="flex flex-1 flex-col gap-3 p-4">
                  <p className="truncate text-sm font-medium text-[#0F172A]">
                    {photo.filename}
                  </p>
                  <a
                    href={`/api/orders/${encodeURIComponent(
                      token
                    )}/download?photoId=${encodeURIComponent(photo.id)}`}
                    className="mt-auto inline-flex h-12 w-full items-center justify-center gap-2 bg-[#0f2429] px-4 text-sm font-bold text-[#f4f7f6] no-underline hover:bg-[#142e34]"
                  >
                    <Download className="h-4 w-4 text-[#ffb730]" />
                    <span>Baixar em alta resolução</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Suporte */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border border-[#E2E8F0] bg-white p-5">
        <p className="text-sm text-[#475569]">
          Precisa de suporte com o download ou comprovante?
        </p>
        <a
          href={STORE_CONTACT.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-11 items-center gap-2 border border-[#0f2429] px-4 text-sm font-semibold text-[#0f2429] no-underline hover:bg-[#0f2429] hover:text-[#f4f7f6]"
        >
          <MessageCircle className="h-4 w-4" />
          <span className="tabular-nums">
            Suporte WhatsApp {STORE_CONTACT.whatsappDisplay}
          </span>
        </a>
      </div>
    </div>
  );
}
