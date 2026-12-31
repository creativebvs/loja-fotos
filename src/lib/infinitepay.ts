const INFINITEPAY_API_BASE = "https://api.checkout.infinitepay.io";

export function getInfinitePayHandle(): string {
  const raw = process.env.INFINITEPAY_HANDLE?.trim() || "";
  return raw.replace(/^\$+/, "");
}

export function isInfinitePayConfigured(): boolean {
  return Boolean(getInfinitePayHandle());
}

function getInfinitePayHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  const apiKey = process.env.INFINITEPAY_API_KEY?.trim();
  if (apiKey) {
    headers["X-Api-Key"] = apiKey;
  }
  return headers;
}

function formatBrazilPhoneE164(phone: string): string | undefined {
  const digits = phone.replace(/\D/g, "");
  if (!digits) return undefined;
  if (digits.startsWith("55") && (digits.length === 12 || digits.length === 13)) {
    return `+${digits}`;
  }
  if (digits.length === 10 || digits.length === 11) {
    return `+55${digits}`;
  }
  return undefined;
}

function isPublicHttpsUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === "localhost" ||
      host === "127.0.0.1" ||
      host === "0.0.0.0" ||
      host.endsWith(".local")
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export type CreateCheckoutLinkInput = {
  orderId: string;
  accessToken: string;
  totalAmount: number;
  description: string;
  customerName: string;
  customerEmail?: string;
  customerWhatsapp: string;
  siteUrl: string;
};

export type CreateCheckoutLinkResult = {
  checkoutUrl: string;
  slug: string | null;
};

export async function createInfinitePayCheckoutLink(
  input: CreateCheckoutLinkInput
): Promise<CreateCheckoutLinkResult> {
  const handle = getInfinitePayHandle();
  if (!handle) {
    throw new Error(
      "INFINITEPAY_HANDLE não configurado no servidor."
    );
  }

  const priceCents = Math.round(input.totalAmount * 100);
  if (!Number.isFinite(priceCents) || priceCents < 100) {
    throw new Error(
      "O valor mínimo para pagamento na InfinitePay é R$ 1,00."
    );
  }

  const cleanSiteUrl = input.siteUrl.replace(/\/+$/, "");
  const redirectUrl = `${cleanSiteUrl}/pedido/${input.accessToken}`;
  const phoneE164 = formatBrazilPhoneE164(input.customerWhatsapp);

  const payload: Record<string, unknown> = {
    handle,
    order_nsu: input.orderId,
    items: [
      {
        quantity: 1,
        price: priceCents,
        description: input.description.slice(0, 120),
      },
    ],
    customer: {
      name: input.customerName.trim(),
      ...(input.customerEmail?.trim()
        ? { email: input.customerEmail.trim() }
        : {}),
      ...(phoneE164 ? { phone_number: phoneE164 } : {}),
    },
    redirect_url: redirectUrl,
  };

  if (isPublicHttpsUrl(cleanSiteUrl)) {
    payload.webhook_url = `${cleanSiteUrl}/api/webhooks/infinitepay`;
  }

  const response = await fetch(`${INFINITEPAY_API_BASE}/links`, {
    method: "POST",
    headers: getInfinitePayHeaders(),
    body: JSON.stringify(payload),
    cache: "no-store",
  });

  const text = await response.text();
  let data: Record<string, unknown> = {};
  try {
    data = text ? (JSON.parse(text) as Record<string, unknown>) : {};
  } catch {
    data = {};
  }

  if (!response.ok) {
    const apiMessage =
      typeof data.message === "string"
        ? data.message
        : typeof data.error === "string"
          ? data.error
          : text.slice(0, 200) || `HTTP ${response.status}`;
    throw new Error(`Falha ao criar link de pagamento na InfinitePay: ${apiMessage}`);
  }

  const checkoutUrl =
    (typeof data.url === "string" && data.url) ||
    (typeof data.checkout_url === "string" && data.checkout_url) ||
    (typeof data.link === "string" && data.link) ||
    "";

  if (!checkoutUrl) {
    throw new Error(
      "A API da InfinitePay não retornou uma URL de checkout válida."
    );
  }

  const slug =
    (typeof data.slug === "string" && data.slug) ||
    (typeof data.invoice_slug === "string" && data.invoice_slug) ||
    null;

  return { checkoutUrl, slug };
}

export type PaymentCheckResult = {
  success: boolean;
  paid: boolean;
  amount: number | null;
  paid_amount: number | null;
  installments: number | null;
  capture_method: string | null;
};

export async function checkInfinitePayPayment(params: {
  orderNsu: string;
  transactionNsu: string;
  slug: string;
}): Promise<PaymentCheckResult> {
  const handle = getInfinitePayHandle();
  if (!handle) {
    throw new Error("INFINITEPAY_HANDLE não configurado no servidor.");
  }

  const response = await fetch(`${INFINITEPAY_API_BASE}/payment_check`, {
    method: "POST",
    headers: getInfinitePayHeaders(),
    body: JSON.stringify({
      handle,
      order_nsu: params.orderNsu,
      transaction_nsu: params.transactionNsu,
      slug: params.slug,
    }),
    cache: "no-store",
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => "");
    throw new Error(
      `Falha ao verificar pagamento na InfinitePay (HTTP ${response.status}): ${errorText.slice(0, 160)}`
    );
  }

  const data = (await response.json()) as Record<string, unknown>;

  return {
    success: Boolean(data.success),
    paid: data.paid === true,
    amount: typeof data.amount === "number" ? data.amount : null,
    paid_amount: typeof data.paid_amount === "number" ? data.paid_amount : null,
    installments: typeof data.installments === "number" ? data.installments : null,
    capture_method:
      typeof data.capture_method === "string" ? data.capture_method : null,
  };
}
